# Discussion Thread System

A full-stack discussion thread system with nested comments, similar to Reddit, GitHub, or Medium comments.

## Features

- **Create Posts** - Users can create posts with title and content
- **Nested Comments** - Unlimited depth comment threading
- **Reply to Comments** - Reply to posts or any comment in the thread
- **Real-time Updates** - Optimistic UI updates for better UX
- **Clean Architecture** - Separation of concerns with controllers, services, and models

## Tech Stack

### Backend
- **Node.js** with Express
- **MongoDB** with Mongoose
- **TypeScript** for type safety

### Frontend
- **Next.js** (React framework)
- **TanStack Query** for data fetching and mutations
- **Axios** for HTTP requests
- **Tailwind CSS** for styling

## Project Structure

```
thread-system/
├── apps/
│   ├── web/              # Frontend application (Next.js)
│   │   ├── src/
│   │   │   ├── app/      # Next.js pages
│   │   │   ├── components/  # React components
│   │   │   ├── hooks/    # Custom React hooks (TanStack Query)
│   │   │   ├── lib/      # API client (Axios)
│   │   │   └── types/    # TypeScript types
│   │   └── package.json
│   └── server/           # Backend API (Express)
│       ├── src/
│       │   └── modules/
│       │       ├── post/     # Post controllers, services, routes
│       │       └── comment/  # Comment controllers, services, routes
│       └── package.json
├── packages/
│   ├── db/               # Database models (Mongoose)
│   │   └── src/
│   │       └── models/
│   │           ├── post.ts
│   │           └── comment.ts
│   ├── env/              # Environment variable validation
│   └── config/           # Shared TypeScript config
└── package.json          # Root workspace configuration
```

## Getting Started

### Prerequisites

- Node.js 18+ 
- pnpm (package manager)
- MongoDB instance (local or cloud)

### Installation

1. Clone the repository and install dependencies:

```bash
pnpm install
```

### Database Setup

1. Create a `.env` file in `apps/server/`:

```env
DATABASE_URL=mongodb://localhost:27017
CORS_ORIGIN=http://localhost:3001
```

2. Create a `.env.local` file in `apps/web/`:

```env
NEXT_PUBLIC_SERVER_URL=http://localhost:3000
```

3. Make sure MongoDB is running and accessible at the configured URL.

### Running the Application

Start both frontend and backend in development mode:

```bash
pnpm run dev
```

This will start:
- **Backend API**: http://localhost:3000
- **Frontend**: http://localhost:3001

Or run them separately:

```bash
# Backend only
pnpm run dev:server

# Frontend only
pnpm run dev:web
```

## API Endpoints

### Posts

- `POST /posts` - Create a new post
  ```json
  {
    "title": "Post Title",
    "content": "Post content here"
  }
  ```

- `GET /posts` - Get all posts
- `GET /posts/:id` - Get a single post by ID

### Comments

- `POST /comments` - Create a comment or reply
  ```json
  {
    "postId": "post_id_here",
    "text": "Comment text",
    "parentCommentId": null  // null for top-level, comment ID for replies
  }
  ```

- `GET /posts/:id/comments` - Get all comments for a post (returns nested tree structure)

## How Nested Comments Work

### Backend Architecture

The nested comment system uses a **parent-child relationship** model:

1. **Comment Model** (`packages/db/src/models/comment.ts`):
   - `postId`: Reference to the post
   - `text`: Comment content
   - `parentCommentId`: Reference to parent comment (null for top-level comments)
   - `createdAt`: Timestamp

2. **Tree Building** (`apps/server/src/modules/comment/comment-service.ts`):
   - The `getCommentTree()` method builds a nested tree structure from flat comment data
   - Uses a two-pass algorithm:
     - **First pass**: Create a map of all comments with empty children arrays
     - **Second pass**: Attach children to their parents based on `parentCommentId`
   - Returns only root-level comments (where `parentCommentId` is null)
   - Each comment includes a `children` array containing its nested replies

### Frontend Rendering

1. **Comment Tree Component** (`apps/web/src/components/CommentTree.tsx`):
   - Recursively renders the comment tree
   - Each level is visually indented using CSS margins
   - Reply forms appear inline when "Reply" is clicked
   - Uses TanStack Query for data fetching and optimistic updates

2. **Data Flow**:
   - Frontend fetches comment tree via `GET /posts/:id/comments`
   - Backend returns nested structure: `[{ comment, children: [...] }]`
   - React component recursively renders each level
   - New comments are optimistically added to the tree before server confirmation

### Example Comment Structure

```
Post: "What do you think about TypeScript?"
├── Comment 1: "I love it!"
│   ├── Reply 1.1: "Me too!"
│   │   └── Reply 1.1.1: "Same here!"
│   └── Reply 1.2: "It's great for large projects"
└── Comment 2: "It adds complexity"
    └── Reply 2.1: "But the benefits outweigh it"
```

## Development

### Type Checking

```bash
pnpm run check-types
```

### Linting and Formatting

```bash
pnpm run check
```

### Building for Production

```bash
pnpm run build
```

## Code Structure Highlights

### Backend

- **Controllers** (`apps/server/src/modules/*/.*-controller.ts`): Handle HTTP requests/responses
- **Services** (`apps/server/src/modules/*/.*-service.ts`): Business logic and database operations
- **Routes** (`apps/server/src/modules/*/.*-routes.ts`): Express route definitions

### Frontend

- **API Client** (`apps/web/src/lib/api.ts`): Axios instance with base URL configuration
- **Custom Hooks** (`apps/web/src/hooks/`): TanStack Query hooks wrapping API calls
  - `usePosts()`: Fetch all posts
  - `usePost(id)`: Fetch single post
  - `useCreatePost()`: Create post mutation
  - `usePostComments(postId)`: Fetch comment tree
  - `useCreateComment()`: Create comment/reply mutation with optimistic updates
- **Components**: Reusable React components for UI rendering

## Notes

- No authentication is implemented (as per requirements)
- No UI component libraries are used (plain HTML + Tailwind CSS)
- Focus on correctness, clean architecture, and readability
- Optimistic updates provide instant feedback before server confirmation
