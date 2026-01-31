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

describe("POST /comments", () => {
	test("creates a top-level comment when authenticated", async () => {
		const user = await createAuthenticatedUser(app);
		const post = await createTestPost(app, user.token);

		const res = await request(app)
			.post("/comments")
			.set("Authorization", `Bearer ${user.token}`)
			.send({
				postId: post.id,
				text: "This is a comment",
			});

		expect(res.status).toBe(201);
		expect(res.body._id).toBeDefined();
		expect(res.body.text).toBe("This is a comment");
		expect(res.body.postId).toBe(post.id);
		expect(res.body.parentCommentId).toBeNull();
	});

	test("creates a reply comment", async () => {
		const user = await createAuthenticatedUser(app);
		const post = await createTestPost(app, user.token);

		// Create parent comment
		const parentRes = await request(app)
			.post("/comments")
			.set("Authorization", `Bearer ${user.token}`)
			.send({
				postId: post.id,
				text: "Parent comment",
			});

		const parentCommentId = parentRes.body._id;

		// Create reply
		const res = await request(app)
			.post("/comments")
			.set("Authorization", `Bearer ${user.token}`)
			.send({
				postId: post.id,
				text: "Reply comment",
				parentCommentId,
			});

		expect(res.status).toBe(201);
		expect(res.body.text).toBe("Reply comment");
		expect(res.body.parentCommentId).toBe(parentCommentId);
	});

	test("returns 401 when not authenticated", async () => {
		const user = await createAuthenticatedUser(app);
		const post = await createTestPost(app, user.token);

		const res = await request(app).post("/comments").send({
			postId: post.id,
			text: "This is a comment",
		});

		expect(res.status).toBe(401);
	});

	test("returns 404 for non-existent post", async () => {
		const user = await createAuthenticatedUser(app);
		const fakePostId = "507f1f77bcf86cd799439011";

		const res = await request(app)
			.post("/comments")
			.set("Authorization", `Bearer ${user.token}`)
			.send({
				postId: fakePostId,
				text: "This is a comment",
			});

		expect(res.status).toBe(404);
		expect(res.body.errors[0].msg).toBe("Post not found");
	});

	test("returns 400 for missing postId", async () => {
		const user = await createAuthenticatedUser(app);

		const res = await request(app)
			.post("/comments")
			.set("Authorization", `Bearer ${user.token}`)
			.send({
				text: "This is a comment",
			});

		expect(res.status).toBe(400);
		expect(res.body).toBeInstanceOf(Array);
		expect(res.body[0].errors).toBeDefined();
	});

	test("returns 400 for missing text", async () => {
		const user = await createAuthenticatedUser(app);
		const post = await createTestPost(app, user.token);

		const res = await request(app)
			.post("/comments")
			.set("Authorization", `Bearer ${user.token}`)
			.send({
				postId: post.id,
			});

		expect(res.status).toBe(400);
		expect(res.body).toBeInstanceOf(Array);
		expect(res.body[0].errors).toBeDefined();
	});

	test("returns 400 for empty text", async () => {
		const user = await createAuthenticatedUser(app);
		const post = await createTestPost(app, user.token);

		const res = await request(app)
			.post("/comments")
			.set("Authorization", `Bearer ${user.token}`)
			.send({
				postId: post.id,
				text: "",
			});

		expect(res.status).toBe(400);
		expect(res.body).toBeInstanceOf(Array);
		expect(res.body[0].errors).toBeDefined();
	});
});

describe("GET /posts/:id/comments", () => {
	test("returns empty array when no comments exist", async () => {
		const user = await createAuthenticatedUser(app);
		const post = await createTestPost(app, user.token);

		const res = await request(app)
			.get(`/posts/${post.id}/comments`)
			.set("Authorization", `Bearer ${user.token}`);

		expect(res.status).toBe(200);
		expect(res.body).toEqual([]);
	});

	test("returns comments as a tree structure", async () => {
		const user = await createAuthenticatedUser(app);
		const post = await createTestPost(app, user.token);

		// Create top-level comment
		await request(app)
			.post("/comments")
			.set("Authorization", `Bearer ${user.token}`)
			.send({
				postId: post.id,
				text: "Top level comment",
			});

		const res = await request(app)
			.get(`/posts/${post.id}/comments`)
			.set("Authorization", `Bearer ${user.token}`);

		expect(res.status).toBe(200);
		expect(res.body).toHaveLength(1);
		expect(res.body[0].text).toBe("Top level comment");
		expect(res.body[0].children).toEqual([]);
	});

	test("returns nested comment structure", async () => {
		const user = await createAuthenticatedUser(app);
		const post = await createTestPost(app, user.token);

		// Create parent comment
		const parentRes = await request(app)
			.post("/comments")
			.set("Authorization", `Bearer ${user.token}`)
			.send({
				postId: post.id,
				text: "Parent comment",
			});

		const parentCommentId = parentRes.body._id;

		// Create child comment
		await request(app)
			.post("/comments")
			.set("Authorization", `Bearer ${user.token}`)
			.send({
				postId: post.id,
				text: "Child comment",
				parentCommentId,
			});

		const res = await request(app)
			.get(`/posts/${post.id}/comments`)
			.set("Authorization", `Bearer ${user.token}`);

		expect(res.status).toBe(200);
		expect(res.body).toHaveLength(1);
		expect(res.body[0].text).toBe("Parent comment");
		expect(res.body[0].children).toHaveLength(1);
		expect(res.body[0].children[0].text).toBe("Child comment");
	});

	test("returns deeply nested comments", async () => {
		const user = await createAuthenticatedUser(app);
		const post = await createTestPost(app, user.token);

		// Create level 1 comment
		const level1Res = await request(app)
			.post("/comments")
			.set("Authorization", `Bearer ${user.token}`)
			.send({
				postId: post.id,
				text: "Level 1",
			});

		// Create level 2 comment
		const level2Res = await request(app)
			.post("/comments")
			.set("Authorization", `Bearer ${user.token}`)
			.send({
				postId: post.id,
				text: "Level 2",
				parentCommentId: level1Res.body._id,
			});

		// Create level 3 comment
		await request(app)
			.post("/comments")
			.set("Authorization", `Bearer ${user.token}`)
			.send({
				postId: post.id,
				text: "Level 3",
				parentCommentId: level2Res.body._id,
			});

		const res = await request(app)
			.get(`/posts/${post.id}/comments`)
			.set("Authorization", `Bearer ${user.token}`);

		expect(res.status).toBe(200);
		expect(res.body).toHaveLength(1);
		expect(res.body[0].text).toBe("Level 1");
		expect(res.body[0].children[0].text).toBe("Level 2");
		expect(res.body[0].children[0].children[0].text).toBe("Level 3");
	});

	test("returns multiple top-level comments with their children", async () => {
		const user = await createAuthenticatedUser(app);
		const post = await createTestPost(app, user.token);

		// Create first top-level comment
		const topLevel1Res = await request(app)
			.post("/comments")
			.set("Authorization", `Bearer ${user.token}`)
			.send({
				postId: post.id,
				text: "Top Level 1",
			});

		// Create second top-level comment
		await request(app)
			.post("/comments")
			.set("Authorization", `Bearer ${user.token}`)
			.send({
				postId: post.id,
				text: "Top Level 2",
			});

		// Create reply to first comment
		await request(app)
			.post("/comments")
			.set("Authorization", `Bearer ${user.token}`)
			.send({
				postId: post.id,
				text: "Reply to Top Level 1",
				parentCommentId: topLevel1Res.body._id,
			});

		const res = await request(app)
			.get(`/posts/${post.id}/comments`)
			.set("Authorization", `Bearer ${user.token}`);

		expect(res.status).toBe(200);
		expect(res.body).toHaveLength(2);

		// Comments are sorted by createdAt ascending
		const topLevel1 = res.body.find(
			(c: { text: string }) => c.text === "Top Level 1",
		);
		const topLevel2 = res.body.find(
			(c: { text: string }) => c.text === "Top Level 2",
		);

		expect(topLevel1).toBeDefined();
		expect(topLevel2).toBeDefined();
		expect(topLevel1.children).toHaveLength(1);
		expect(topLevel1.children[0].text).toBe("Reply to Top Level 1");
		expect(topLevel2.children).toHaveLength(0);
	});

	test("populates owner information in comments", async () => {
		const user = await createAuthenticatedUser(app, { name: "Commenter" });
		const post = await createTestPost(app, user.token);

		await request(app)
			.post("/comments")
			.set("Authorization", `Bearer ${user.token}`)
			.send({
				postId: post.id,
				text: "Test comment",
			});

		const res = await request(app)
			.get(`/posts/${post.id}/comments`)
			.set("Authorization", `Bearer ${user.token}`);

		expect(res.status).toBe(200);
		expect(res.body[0].owner).toBeDefined();
		expect(res.body[0].owner.name).toBe("Commenter");
	});

	test("returns 404 for non-existent post", async () => {
		const user = await createAuthenticatedUser(app);
		const fakePostId = "507f1f77bcf86cd799439011";

		const res = await request(app)
			.get(`/posts/${fakePostId}/comments`)
			.set("Authorization", `Bearer ${user.token}`);

		expect(res.status).toBe(404);
		expect(res.body.errors[0].msg).toBe("Post not found");
	});

	test("returns 401 when not authenticated", async () => {
		const user = await createAuthenticatedUser(app);
		const post = await createTestPost(app, user.token);

		const res = await request(app).get(`/posts/${post.id}/comments`);

		expect(res.status).toBe(401);
	});
});
