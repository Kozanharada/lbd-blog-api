# Copilot Instructions

## Project Overview

LBD Blog API — an Express.js REST API written in TypeScript, using Prisma ORM with MariaDB.

The product is a **micro-blogging platform** where users can publish short text posts and interact with other users through likes and follows.

The system focuses on **text-first posts** similar to a simplified micro-blog (Twitter/X style).

---

# Product Context

This API powers a **micro-blogging platform** with the following capabilities:

Users can:

- Register and authenticate
- Create short text posts (max **280 characters**)
- View posts from other users
- Like and unlike posts
- Follow and unfollow users
- View a personalized timeline based on followed users

Posts are primarily **text-only**. Media support is not required unless explicitly requested.

---

# Core Domain Concepts

## User

Represents an account in the system.

Capabilities:

- create posts
- follow other users
- like posts

---

## Post

A short text message created by a user.

Rules:

- maximum **280 characters**
- belongs to one author
- can receive likes from other users

---

## Follow

Represents a relationship between two users.

Fields conceptually include:

- followerId
- followingId

This relationship determines which posts appear in the timeline.

---

## Like

Represents a user's interaction with a post.

Rules:

- one user can like a post **only once**
- liking again should return the existing state

---

# Product Rules

These rules must always be respected when generating features.

## Post Rules

- Post content must be **≤ 280 characters**
- Empty posts are not allowed
- Posts are immutable except for deletion

---

## Timeline Rules

User timeline must include:

- posts from users they follow
- sorted by **newest first**

Pagination should prefer **cursor-based pagination**.

---

## Follow Rules

- A user cannot follow themselves
- Duplicate follow relationships must not exist

---

# Expected Domain Modules

The main modules expected in this API:

```
auth
users
posts
likes
follows
timeline
```

When implementing new features, prefer **extending these modules** instead of introducing unrelated ones.

---

## Commands

```bash
# Development
npm run dev              # Watch mode with tsx
npm run start:dev        # Faster dev with nodemon + @swc-node

# Build & Production
npm run build            # Compile TypeScript + copy prisma folder
npm start                # Run production build

# Database
npm run db.migrate       # Run Prisma migrations
npm run db.generate      # Regenerate Prisma client
npm run db.push          # Push schema without migration file

# Code Quality
npm run lint             # Run ESLint
npm run lint:fix         # Auto-fix style issues
```

**No test framework is configured.** Do not add test scripts or suggest running tests.

## Architecture

Layered architecture: **Route → Controller → Service → Repository → Prisma**

```
src/
├── app/            # Feature modules (one folder per domain)
├── middleware/     # Express middleware (auth, validation, errors, etc.)
├── routes/         # Central route aggregation
├── config/         # App config and env loading (dotenv)
├── utils/          # Shared helpers
├── lib/            # Third-party integrations (Prisma client, Redis, GCS)
└── interface/      # Global TypeScript types
```

Feature modules follow a strict per-file pattern:

```
app/{feature}/
├── {feature}.controller.ts   # HTTP handlers only — no business logic
├── {feature}.service.ts      # Business logic
├── {feature}.repository.ts   # Prisma queries
├── {feature}.route.ts        # Route definitions + validation middleware
├── {feature}.request.ts      # Zod validation schemas
├── {feature}.dto.ts          # Response shape types
└── {feature}.mapper.ts       # Entity → DTO transformations
```

## Responsibilities

### Controller

- HTTP layer only
- parses request
- sends response
- **no business logic**

### Service

Contains **business logic** and domain rules.

Examples:

- validating post length
- checking follow relationship
- preventing duplicate likes

### Repository

Handles **Prisma queries only**.

Rules:

- no business logic
- only database interaction

## Key Conventions

### Error Handling

Use the custom `AppError` class. Controllers check for it and pass to `next()`:

```typescript
if (result instanceof AppError) {
	next(result)
	return
}
```

All async route handlers are wrapped with `catchAsync` — do not use try/catch in controllers directly.

### Validation

Zod schemas live in `{feature}.request.ts`. Apply them on the route using the `validate` middleware:

```typescript
route.post(
	'/',
	validate(createUserSchema, 'body'),
	catchAsync(controller.create),
)
```

### Response Format

All responses use a consistent shape:

```json
{ "status": "success", "message": "...", "data": { ... }, "meta": { ... } }
```

### Soft Deletes

All Prisma queries must filter out soft-deleted records with `deletedAt: null`. Never hard-delete unless explicitly required.

### Prisma Client

Import from `src/lib/prisma.ts`, not directly from `@prisma/client`. The client uses the MariaDB adapter with a pool of 5 connections.

### Code Style

Enforced by ESLint + Prettier:

- **No semicolons**
- **Single quotes**
- **Tabs** (not spaces)

Run `npm run lint:fix` before committing.

## Environment

Config is loaded via `src/config/env-loader.ts` (dotenv) and exported as a typed object from `src/config/index.ts`. Reference `.env.example` for required variables. Never access `process.env` directly — use the config object instead.

Key env vars: `DATABASE_URL`, `JWT_ACCESS_PRIVATE_KEY`, `JWT_REFRESH_PRIVATE_KEY`, `ALLOWED_ORIGINS`.

## Authentication

JWT-based with distinct token types (`AUTH`, `ACCESS`, `REFRESH`). Auth middleware lives in `src/middleware/`. Protect routes by applying the auth middleware in the route file.

## Security Middleware (applied globally in order)

1. Custom security headers (CSP, X-Frame-Options, HSTS)
2. Gzip compression
3. Rate limiting (100 req / 15 min per IP)
4. CORS (dynamic origin matching from `ALLOWED_ORIGINS`)
5. Morgan request logging
6. JSON body parsing
7. Routes
8. Error handlers (operational + unhandled)
