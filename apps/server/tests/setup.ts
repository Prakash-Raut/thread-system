import type { Express } from "express";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import request from "supertest";

import { createApp } from "@/app";

let mongoServer: MongoMemoryServer | null = null;

/**
 * Start the in-memory MongoDB server and connect mongoose to it.
 * Call this in beforeAll() of your test files.
 */
export async function setupTestDB(): Promise<void> {
	// MongoMemoryServer may need to download MongoDB binaries on first run
	// This can take a while, so we don't set a timeout here
	mongoServer = await MongoMemoryServer.create({
		binary: {
			downloadDir:
				"./node_modules/.cache/mongodb-memory-server/mongodb-binaries",
		},
	});
	const uri = mongoServer.getUri();
	await mongoose.connect(uri);
}

/**
 * Disconnect mongoose and stop the in-memory MongoDB server.
 * Call this in afterAll() of your test files.
 */
export async function teardownTestDB(): Promise<void> {
	if (mongoose.connection.readyState === 1) {
		await mongoose.disconnect();
	}
	if (mongoServer) {
		await mongoServer.stop();
		mongoServer = null;
	}
}

/**
 * Clear all collections in the test database.
 * Call this in afterEach() to ensure test isolation.
 */
export async function clearTestDB(): Promise<void> {
	const collections = mongoose.connection.collections;
	for (const key in collections) {
		await collections[key]?.deleteMany({});
	}
}

/**
 * Create a test Express app instance.
 */
export function createTestApp(): Express {
	return createApp({ corsOrigin: "*" });
}

interface TestUser {
	id: string;
	name: string;
	email: string;
	password: string;
	token: string;
}

/**
 * Create a user and return their details along with an auth token.
 * Useful for tests that require authentication.
 */
export async function createAuthenticatedUser(
	app: Express,
	userData: { name?: string; email?: string; password?: string } = {},
): Promise<TestUser> {
	const name = userData.name ?? "Test User";
	const email = userData.email ?? `test-${Date.now()}@example.com`;
	const password = userData.password ?? "password123";

	// Register the user
	const registerRes = await request(app).post("/auth/register").send({
		name,
		email,
		password,
	});

	if (registerRes.status !== 201) {
		throw new Error(
			`Failed to register user: ${JSON.stringify(registerRes.body)}`,
		);
	}

	// Login to get the token
	const loginRes = await request(app).post("/auth/login").send({
		email,
		password,
	});

	if (loginRes.status !== 200) {
		throw new Error(`Failed to login user: ${JSON.stringify(loginRes.body)}`);
	}

	return {
		id: registerRes.body.userId,
		name,
		email,
		password,
		token: loginRes.body.accessToken,
	};
}

/**
 * Create a post for testing purposes.
 */
export async function createTestPost(
	app: Express,
	token: string,
	postData: { title?: string; content?: string } = {},
): Promise<{ id: string; title: string; content: string }> {
	const title = postData.title ?? "Test Post";
	const content = postData.content ?? "Test content for the post";

	const res = await request(app)
		.post("/posts")
		.set("Authorization", `Bearer ${token}`)
		.send({ title, content });

	if (res.status !== 201) {
		throw new Error(`Failed to create post: ${JSON.stringify(res.body)}`);
	}

	return {
		id: res.body._id,
		title: res.body.title,
		content: res.body.content,
	};
}
