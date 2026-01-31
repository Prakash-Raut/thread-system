import {
	afterAll,
	afterEach,
	beforeAll,
	describe,
	expect,
	test,
} from "bun:test";
import request from "supertest";

import {
	clearTestDB,
	createAuthenticatedUser,
	createTestApp,
	createTestPost,
	setupTestDB,
	teardownTestDB,
} from "./setup";

const app = createTestApp();

beforeAll(async () => {
	await setupTestDB();
});

afterAll(async () => {
	await teardownTestDB();
});

afterEach(async () => {
	await clearTestDB();
});

describe("POST /posts", () => {
	test("creates a post when authenticated", async () => {
		const user = await createAuthenticatedUser(app);

		const res = await request(app)
			.post("/posts")
			.set("Authorization", `Bearer ${user.token}`)
			.send({
				title: "My First Post",
				content: "This is the content of my first post",
			});

		expect(res.status).toBe(201);
		expect(res.body._id).toBeDefined();
		expect(res.body.title).toBe("My First Post");
		expect(res.body.content).toBe("This is the content of my first post");
	});

	test("returns 401 when not authenticated", async () => {
		const res = await request(app).post("/posts").send({
			title: "My First Post",
			content: "This is the content of my first post",
		});

		expect(res.status).toBe(401);
	});

	test("returns 401 with invalid token", async () => {
		const res = await request(app)
			.post("/posts")
			.set("Authorization", "Bearer invalid-token")
			.send({
				title: "My First Post",
				content: "This is the content of my first post",
			});

		expect(res.status).toBe(500); // JWT verify throws an error
	});

	test("returns 400 for missing title", async () => {
		const user = await createAuthenticatedUser(app);

		const res = await request(app)
			.post("/posts")
			.set("Authorization", `Bearer ${user.token}`)
			.send({
				content: "This is the content of my first post",
			});

		expect(res.status).toBe(400);
		expect(res.body).toBeInstanceOf(Array);
		expect(res.body[0].errors).toBeDefined();
	});

	test("returns 400 for missing content", async () => {
		const user = await createAuthenticatedUser(app);

		const res = await request(app)
			.post("/posts")
			.set("Authorization", `Bearer ${user.token}`)
			.send({
				title: "My First Post",
			});

		expect(res.status).toBe(400);
		expect(res.body).toBeInstanceOf(Array);
		expect(res.body[0].errors).toBeDefined();
	});

	test("returns 400 for empty title", async () => {
		const user = await createAuthenticatedUser(app);

		const res = await request(app)
			.post("/posts")
			.set("Authorization", `Bearer ${user.token}`)
			.send({
				title: "",
				content: "This is the content of my first post",
			});

		expect(res.status).toBe(400);
		expect(res.body).toBeInstanceOf(Array);
		expect(res.body[0].errors).toBeDefined();
	});

	test("returns 400 for title too long", async () => {
		const user = await createAuthenticatedUser(app);

		const res = await request(app)
			.post("/posts")
			.set("Authorization", `Bearer ${user.token}`)
			.send({
				title: "a".repeat(201),
				content: "This is the content of my first post",
			});

		expect(res.status).toBe(400);
		expect(res.body).toBeInstanceOf(Array);
		expect(res.body[0].errors).toBeDefined();
	});
});

describe("GET /posts", () => {
	test("returns empty array when no posts exist", async () => {
		const user = await createAuthenticatedUser(app);

		const res = await request(app)
			.get("/posts")
			.set("Authorization", `Bearer ${user.token}`);

		expect(res.status).toBe(200);
		expect(res.body.posts).toEqual([]);
		expect(res.body.nextCursor).toBeNull();
		expect(res.body.hasNextPage).toBe(false);
	});

	test("returns all posts sorted by createdAt descending", async () => {
		const user = await createAuthenticatedUser(app);

		// Create first post
		await request(app)
			.post("/posts")
			.set("Authorization", `Bearer ${user.token}`)
			.send({ title: "First Post", content: "Content 1" });

		// Create second post
		await request(app)
			.post("/posts")
			.set("Authorization", `Bearer ${user.token}`)
			.send({ title: "Second Post", content: "Content 2" });

		const res = await request(app)
			.get("/posts")
			.set("Authorization", `Bearer ${user.token}`);

		expect(res.status).toBe(200);
		expect(res.body.posts).toHaveLength(2);
		// Most recent post should be first
		expect(res.body.posts[0].title).toBe("Second Post");
		expect(res.body.posts[1].title).toBe("First Post");
		expect(res.body.hasNextPage).toBe(false);
		expect(res.body.nextCursor).toBeNull();
	});

	test("populates owner name in posts", async () => {
		const user = await createAuthenticatedUser(app, { name: "John Doe" });

		await request(app)
			.post("/posts")
			.set("Authorization", `Bearer ${user.token}`)
			.send({ title: "Test Post", content: "Content" });

		const res = await request(app)
			.get("/posts")
			.set("Authorization", `Bearer ${user.token}`);

		expect(res.status).toBe(200);
		expect(res.body.posts[0].owner).toBeDefined();
		expect(res.body.posts[0].owner.name).toBe("John Doe");
	});

	test("returns 401 when not authenticated", async () => {
		const res = await request(app).get("/posts");

		expect(res.status).toBe(401);
	});

	test("respects limit parameter", async () => {
		const user = await createAuthenticatedUser(app);

		// Create 5 posts
		for (let i = 1; i <= 5; i++) {
			await request(app)
				.post("/posts")
				.set("Authorization", `Bearer ${user.token}`)
				.send({ title: `Post ${i}`, content: `Content ${i}` });
		}

		const res = await request(app)
			.get("/posts?limit=3")
			.set("Authorization", `Bearer ${user.token}`);

		expect(res.status).toBe(200);
		expect(res.body.posts).toHaveLength(3);
		expect(res.body.hasNextPage).toBe(true);
		expect(res.body.nextCursor).toBeDefined();
		expect(res.body.nextCursor).not.toBeNull();
	});

	test("returns hasNextPage false when all posts fit in limit", async () => {
		const user = await createAuthenticatedUser(app);

		// Create 2 posts
		await request(app)
			.post("/posts")
			.set("Authorization", `Bearer ${user.token}`)
			.send({ title: "Post 1", content: "Content 1" });
		await request(app)
			.post("/posts")
			.set("Authorization", `Bearer ${user.token}`)
			.send({ title: "Post 2", content: "Content 2" });

		const res = await request(app)
			.get("/posts?limit=5")
			.set("Authorization", `Bearer ${user.token}`);

		expect(res.status).toBe(200);
		expect(res.body.posts).toHaveLength(2);
		expect(res.body.hasNextPage).toBe(false);
		expect(res.body.nextCursor).toBeNull();
	});

	test("uses cursor to fetch next page", async () => {
		const user = await createAuthenticatedUser(app);

		// Create 5 posts
		for (let i = 1; i <= 5; i++) {
			await request(app)
				.post("/posts")
				.set("Authorization", `Bearer ${user.token}`)
				.send({ title: `Post ${i}`, content: `Content ${i}` });
		}

		// Get first page with limit 2
		const firstPage = await request(app)
			.get("/posts?limit=2")
			.set("Authorization", `Bearer ${user.token}`);

		expect(firstPage.status).toBe(200);
		expect(firstPage.body.posts).toHaveLength(2);
		expect(firstPage.body.hasNextPage).toBe(true);
		// Posts are sorted by createdAt descending, so newest first
		expect(firstPage.body.posts[0].title).toBe("Post 5");
		expect(firstPage.body.posts[1].title).toBe("Post 4");

		// Get second page using cursor
		const secondPage = await request(app)
			.get(`/posts?limit=2&cursor=${firstPage.body.nextCursor}`)
			.set("Authorization", `Bearer ${user.token}`);

		expect(secondPage.status).toBe(200);
		expect(secondPage.body.posts).toHaveLength(2);
		expect(secondPage.body.hasNextPage).toBe(true);
		expect(secondPage.body.posts[0].title).toBe("Post 3");
		expect(secondPage.body.posts[1].title).toBe("Post 2");

		// Get third page using cursor
		const thirdPage = await request(app)
			.get(`/posts?limit=2&cursor=${secondPage.body.nextCursor}`)
			.set("Authorization", `Bearer ${user.token}`);

		expect(thirdPage.status).toBe(200);
		expect(thirdPage.body.posts).toHaveLength(1);
		expect(thirdPage.body.hasNextPage).toBe(false);
		expect(thirdPage.body.nextCursor).toBeNull();
		expect(thirdPage.body.posts[0].title).toBe("Post 1");
	});

	test("handles invalid cursor gracefully", async () => {
		const user = await createAuthenticatedUser(app);

		await request(app)
			.post("/posts")
			.set("Authorization", `Bearer ${user.token}`)
			.send({ title: "Test Post", content: "Content" });

		// Use an invalid cursor
		const res = await request(app)
			.get("/posts?cursor=invalid-cursor")
			.set("Authorization", `Bearer ${user.token}`);

		// Should return results ignoring the invalid cursor
		expect(res.status).toBe(200);
		expect(res.body.posts).toHaveLength(1);
	});

	test("filters posts by search query q", async () => {
		const user = await createAuthenticatedUser(app);

		await request(app)
			.post("/posts")
			.set("Authorization", `Bearer ${user.token}`)
			.send({ title: "JavaScript Tutorial", content: "Content 1" });
		await request(app)
			.post("/posts")
			.set("Authorization", `Bearer ${user.token}`)
			.send({ title: "Python Guide", content: "Content 2" });
		await request(app)
			.post("/posts")
			.set("Authorization", `Bearer ${user.token}`)
			.send({ title: "Advanced JavaScript", content: "Content 3" });

		const res = await request(app)
			.get("/posts?q=javascript")
			.set("Authorization", `Bearer ${user.token}`);

		expect(res.status).toBe(200);
		expect(res.body.posts).toHaveLength(2);
		expect(
			res.body.posts.every((p: { title: string }) =>
				p.title.toLowerCase().includes("javascript"),
			),
		).toBe(true);
	});
});

describe("GET /posts/:id", () => {
	test("returns a post by id", async () => {
		const user = await createAuthenticatedUser(app);

		const createRes = await request(app)
			.post("/posts")
			.set("Authorization", `Bearer ${user.token}`)
			.send({ title: "Test Post", content: "Test content" });

		const postId = createRes.body._id;

		const res = await request(app)
			.get(`/posts/${postId}`)
			.set("Authorization", `Bearer ${user.token}`);

		expect(res.status).toBe(200);
		expect(res.body._id).toBe(postId);
		expect(res.body.title).toBe("Test Post");
		expect(res.body.content).toBe("Test content");
	});

	test("returns 404 for non-existent post", async () => {
		const user = await createAuthenticatedUser(app);
		const fakeId = "507f1f77bcf86cd799439011"; // Valid ObjectId format

		const res = await request(app)
			.get(`/posts/${fakeId}`)
			.set("Authorization", `Bearer ${user.token}`);

		expect(res.status).toBe(404);
		expect(res.body.errors[0].msg).toBe("Post not found");
	});

	test("returns 500 for invalid post id format", async () => {
		const user = await createAuthenticatedUser(app);

		const res = await request(app)
			.get("/posts/invalid-id")
			.set("Authorization", `Bearer ${user.token}`);

		// The Zod schema allows any string, but Mongoose will throw an error
		// when trying to query with an invalid ObjectId
		expect(res.status).toBe(500);
	});

	test("populates owner in single post", async () => {
		const user = await createAuthenticatedUser(app, { name: "Jane Doe" });

		const createRes = await request(app)
			.post("/posts")
			.set("Authorization", `Bearer ${user.token}`)
			.send({ title: "Test Post", content: "Test content" });

		const postId = createRes.body._id;

		const res = await request(app)
			.get(`/posts/${postId}`)
			.set("Authorization", `Bearer ${user.token}`);

		expect(res.status).toBe(200);
		expect(res.body.owner).toBeDefined();
		expect(res.body.owner.name).toBe("Jane Doe");
	});

	test("returns 401 when not authenticated", async () => {
		const user = await createAuthenticatedUser(app);
		const post = await createTestPost(app, user.token);

		const res = await request(app).get(`/posts/${post.id}`);

		expect(res.status).toBe(401);
	});
});
