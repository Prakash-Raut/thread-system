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
	createTestApp,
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

describe("POST /auth/register", () => {
	test("registers a new user successfully", async () => {
		const res = await request(app).post("/auth/register").send({
			name: "John Doe",
			email: "john@example.com",
			password: "password123",
		});

		expect(res.status).toBe(201);
		expect(res.body.userId).toBeDefined();
	});

	test("returns 400 for duplicate email", async () => {
		// First registration
		await request(app).post("/auth/register").send({
			name: "John Doe",
			email: "john@example.com",
			password: "password123",
		});

		// Second registration with same email
		const res = await request(app).post("/auth/register").send({
			name: "Jane Doe",
			email: "john@example.com",
			password: "password456",
		});

		expect(res.status).toBe(400);
	});

	test("returns 400 for missing name", async () => {
		const res = await request(app).post("/auth/register").send({
			email: "john@example.com",
			password: "password123",
		});

		expect(res.status).toBe(400);
		expect(res.error.text).toBeDefined();
	});

	test("returns 400 for invalid email", async () => {
		const res = await request(app).post("/auth/register").send({
			name: "John Doe",
			email: "invalid-email",
			password: "password123",
		});

		expect(res.status).toBe(400);
		expect(res.error.text).toBeDefined();
	});

	test("returns 400 for password too short", async () => {
		const res = await request(app).post("/auth/register").send({
			name: "John Doe",
			email: "john@example.com",
			password: "short",
		});

		expect(res.status).toBe(400);
		expect(res.error.text).toBeDefined();
	});

	test("returns 400 for password too long", async () => {
		const res = await request(app)
			.post("/auth/register")
			.send({
				name: "John Doe",
				email: "john@example.com",
				password: "a".repeat(33),
			});

		expect(res.status).toBe(400);
		expect(res.error.text).toBeDefined();
	});
});

describe("POST /auth/login", () => {
	const testUser = {
		name: "John Doe",
		email: "john@example.com",
		password: "password123",
	};

	test("logs in successfully with correct credentials", async () => {
		// Register user first
		await request(app).post("/auth/register").send(testUser);

		// Login
		const res = await request(app).post("/auth/login").send({
			email: testUser.email,
			password: testUser.password,
		});

		expect(res.status).toBe(200);
		expect(res.body.accessToken).toBeDefined();
		expect(res.body.user).toBeDefined();
		expect(res.body.user.email).toBe(testUser.email);
	});

	test("sets accessToken cookie on successful login", async () => {
		// Register user first
		await request(app).post("/auth/register").send(testUser);

		// Login
		const res = await request(app).post("/auth/login").send({
			email: testUser.email,
			password: testUser.password,
		});

		expect(res.status).toBe(200);
		const cookies = res.headers["set-cookie"] as unknown as string[];
		expect(cookies).toBeDefined();
		expect(Array.isArray(cookies)).toBe(true);
		expect(cookies.some((c: string) => c.includes("accessToken"))).toBe(true);
	});

	test("returns 404 for non-existent user", async () => {
		const res = await request(app).post("/auth/login").send({
			email: "nonexistent@example.com",
			password: "password123",
		});

		expect(res.status).toBe(404);
	});

	test("returns 401 for wrong password", async () => {
		// Register user first
		await request(app).post("/auth/register").send(testUser);

		// Login with wrong password
		const res = await request(app).post("/auth/login").send({
			email: testUser.email,
			password: "wrongpassword",
		});

		expect(res.status).toBe(401);
	});

	test("returns 400 for invalid email format", async () => {
		const res = await request(app).post("/auth/login").send({
			email: "invalid-email",
			password: "password123",
		});

		expect(res.status).toBe(400);
		expect(res.error?.text).toBeDefined();
	});

	test("returns 400 for missing password", async () => {
		const res = await request(app).post("/auth/login").send({
			email: "john@example.com",
		});

		expect(res.status).toBe(400);
		expect(res.error?.text).toBeDefined();
	});
});
