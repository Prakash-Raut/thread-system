import { dbConnect } from "@/db";
import { Comment } from "@/modules/comment/comment-model";
import { Post } from "@/modules/post/post-model";
import { User } from "@/modules/user/user-model";
import mongoose from "mongoose";

// Configuration
const NUM_USERS = 10;
const NUM_POSTS = 100;
const COMMENTS_PER_POST = 5;
const REPLIES_PER_COMMENT = 3;

// Generate simple dummy users
function generateUsers(count: number) {
	const users = [];
	for (let i = 1; i <= count; i++) {
		users.push({
			name: `User ${i}`,
			email: `user${i}@example.com`,
			password: "password123",
		});
	}
	return users;
}

// Generate simple dummy posts
function generatePosts(count: number) {
	const posts = [];
	for (let i = 1; i <= count; i++) {
		posts.push({
			title: `Post Title ${i}`,
			content: `This is the content for Post ${i}. It contains some sample text to demonstrate the post content.`,
		});
	}
	return posts;
}

async function seed() {
	console.log("🌱 Starting database seed...\n");

	try {
		await dbConnect();
		console.log("📦 Connected to database\n");

		// Clear all existing data
		console.log("🗑️  Clearing existing data...");
		await Promise.all([
			User.deleteMany({}),
			Post.deleteMany({}),
			Comment.deleteMany({}),
		]);
		console.log("   ✓ Cleared Users, Posts, and Comments\n");

		// Create users
		console.log("👥 Creating users...");
		const mockUsers = generateUsers(NUM_USERS);
		const users = await Promise.all(mockUsers.map((user) => User.create(user)));
		console.log(`   ✓ Created ${users.length} users\n`);

		// Create posts with owners assigned sequentially
		console.log("📝 Creating posts...");
		const mockPosts = generatePosts(NUM_POSTS);
		const postsWithOwners = mockPosts.map((post, index) => ({
			...post,
			owner: users[index % users.length]?._id,
		}));
		const posts = await Post.insertMany(postsWithOwners);
		console.log(`   ✓ Created ${posts.length} posts\n`);

		// Create comments with nested replies
		console.log("💬 Creating comments...");
		const createdComments: mongoose.Document[] = [];
		let commentCounter = 1;

		for (let postIndex = 0; postIndex < posts.length; postIndex++) {
			const post = posts[postIndex];

			// Create root comments for each post
			for (let i = 1; i <= COMMENTS_PER_POST; i++) {
				const rootComment = await Comment.create({
					postId: post?._id,
					text: `Comment ${commentCounter} on Post ${postIndex + 1} by User ${((commentCounter - 1) % NUM_USERS) + 1}`,
					parentCommentId: null,
					owner: users[(commentCounter - 1) % users.length]?._id,
				});
				createdComments.push(rootComment);
				const rootCommentNumber = commentCounter;
				commentCounter++;

				// Create replies for each root comment
				for (let j = 1; j <= REPLIES_PER_COMMENT; j++) {
					const reply = await Comment.create({
						postId: post?._id,
						text: `Reply ${j} to Comment ${rootCommentNumber} by User ${((commentCounter - 1) % NUM_USERS) + 1}`,
						parentCommentId: rootComment._id,
						owner: users[(commentCounter - 1) % users.length]?._id,
					});
					createdComments.push(reply);
					const replyNumber = commentCounter;
					commentCounter++;

					// Create one nested reply for first reply only
					if (j === 1) {
						const nestedReply = await Comment.create({
							postId: post?._id,
							text: `Nested reply to Reply ${replyNumber - rootCommentNumber} by User ${((commentCounter - 1) % NUM_USERS) + 1}`,
							parentCommentId: reply._id,
							owner: users[(commentCounter - 1) % users.length]?._id,
						});
						createdComments.push(nestedReply);
						commentCounter++;
					}
				}
			}
		}
		console.log(`   ✓ Created ${createdComments.length} comments\n`);

		console.log("✅ Database seeded successfully!\n");
		console.log("📊 Summary:");
		console.log(`   - Users: ${users.length}`);
		console.log(`   - Posts: ${posts.length}`);
		console.log(`   - Comments: ${createdComments.length}`);
		console.log("\n🔑 All users have password: password123");
		console.log("\n📋 User credentials:");
		for (let i = 1; i <= NUM_USERS; i++) {
			console.log(`   - user${i}@example.com / password123`);
		}
	} catch (error) {
		console.error("❌ Error seeding database:", error);
		process.exit(1);
	} finally {
		await mongoose.disconnect();
		console.log("\n📦 Disconnected from database");
	}
}

seed();
