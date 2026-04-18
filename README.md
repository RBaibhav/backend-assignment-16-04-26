# 📝 Task Manager API

A RESTful Task Management API built with **Node.js**, **Express**, **TypeScript**, **PostgreSQL** (for users), and **MongoDB** (for tasks). It features JWT-based authentication, request validation via Joi, dual-database architecture, and comprehensive error handling.

---

## 📑 Table of Contents

- [Tech Stack](#tech-stack)
- [Folder Structure](#folder-structure)
- [Design Decisions](#design-decisions)
- [Prerequisites](#prerequisites)
- [Setup & Run Locally](#setup--run-locally)
- [Environment Variables](#environment-variables)
- [API Documentation](#api-documentation)
  - [Auth Endpoints](#auth-endpoints)
  - [Task Endpoints](#task-endpoints)
- [Data Validation & Error Handling](#data-validation--error-handling)
- [Demo Video](#demo-video)

---

## 🛠 Tech Stack

| Layer          | Technology                              |
|----------------|-----------------------------------------|
| Runtime        | Node.js (ESM)                           |
| Language       | TypeScript                              |
| Framework      | Express 5                               |
| User Storage   | PostgreSQL + Sequelize ORM              |
| Task Storage   | MongoDB + Mongoose ODM                  |
| Auth           | JSON Web Tokens (JWT) + bcryptjs        |
| Validation     | Joi                                     |
| Dev Tools      | ts-node, nodemon                        |
| Containerization | Docker + Docker Compose               |

---

## 📁 Folder Structure

```
backend-intern-CONVERSELY/
├── src/
│   ├── config/
│   │   ├── mongo.ts          # MongoDB connection helper
│   │   └── postgres.ts       # Sequelize/PostgreSQL instance
│   │
│   ├── controllers/
│   │   ├── authController.ts # register, login, getProfile handlers
│   │   └── taskController.ts # CRUD handlers for tasks
│   │
│   ├── middleware/
│   │   ├── authMiddleware.ts # JWT verification guard
│   │   └── errorMiddleware.ts# Centralised error handler
│   │
│   ├── models/
│   │   ├── user.ts           # Sequelize User model (PostgreSQL)
│   │   └── tasks.ts          # Mongoose Task model (MongoDB)
│   │
│   ├── routes/
│   │   ├── authRoutes.ts     # /api/auth/**  routes
│   │   └── taskRoutes.ts     # /api/tasks/** routes
│   │
│   ├── types/
│   │   └── index.ts          # Shared TypeScript interfaces (AuthRequest, AuthPayload)
│   │
│   ├── validators/
│   │   ├── authValidator.ts  # Joi schema for register
│   │   └── taskValidator.ts  # Joi schemas for create/update task
│   │
│   └── index.ts              # App bootstrap: connect DBs, register routes, start server
│
├── dist/                     # Compiled JS output (after `npm run build`)
├── docker-compose.yml        # Spins up Postgres + MongoDB containers
├── .env                      # Environment variables (not committed—see below)
├── package.json
└── tsconfig.json
```

---

## 🧠 Design Decisions

### 1. Dual-Database Architecture
- **PostgreSQL (Sequelize)** stores **User** records. Relational databases offer strong ACID guarantees and enforce uniqueness constraints (e.g., unique email) at the DB level—ideal for identity data.
- **MongoDB (Mongoose)** stores **Tasks**. Tasks are schema-flexible (optional description, variable fields in future) and naturally document-shaped. MongoDB's `_id` ObjectId is used as the task identifier, referenced as a string in the ownership check.

### 2. JWT Authentication
- Stateless authentication via signed JWTs. The token payload carries `{ id, email }` to avoid any extra DB lookup on every request.
- `authMiddleware` checks `Authorization: Bearer <token>` on every protected route and populates `req.user`.
- Token expiry is configurable via `JWT_EXPIRES_IN` in `.env`.

### 3. Layered / MVC-style Architecture
- **Routes** → define HTTP verb + URL path and chain validators + middleware.
- **Validators** → Joi schemas reject bad input early, before the controller is ever called.
- **Controllers** → perform the business logic (DB reads/writes) and send responses.
- **Middleware** → cross-cutting concerns (auth guard, global error handler).
- **Models** → single source of truth for the data shape and DB interaction.

### 4. Centralised Error Handling
- A single `errorMiddleware` at the end of the Express chain catches all errors forwarded via `next(error)`.
- Sequelize-specific errors (`UniqueConstraintError`, `ValidationError`) are detected by type and mapped to meaningful HTTP responses (409, 400) so controllers stay clean.

### 5. TypeScript Throughout
- `AuthRequest` extends Express's `Request` to carry `req.user` in a type-safe way—no `any` hacks.
- Strict compilation options (`noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`) enforce safety at build time.

### 6. Task Ownership Enforcement
- Every task write/read operation first fetches the task, checks `task.userId === req.user.id`, and returns `403 Forbidden` if they don't match—even before performing the operation.

### 7. Assignment 3: Task Categorization & Tags (Dynamic vs Global)
- **Design Choice:** Categories and Tags are dynamically created by the user (schema includes `userId`), rather than being globally predefined constants.
- **Justification:** Task management is inherently personal. A student might want categories like "Math" and "Science", while a software engineer wants "Bug Fixes" and "Features". Dynamically allowing users to create their own labels provides the necessary flexibility for a real-world SaaS application.

### 8. Assignment 3: Reminder Scheduling (`node-schedule`)
- Used `node-schedule` with an in-memory `Map<taskId, Job>`.
- When a task is created or updated, we calculate `dueDate - 1 hour`. If it's in the future, we schedule a job and store the reference in the map.
- If a task is updated or deleted, we use the `taskId` to fetch the previous job from the Map and `.cancel()` it before rescheduling, avoiding memory leaks and multiple triggers.

### 9. Assignment 3: Webhook Retry Logic
- Created an exponential backoff algorithm wrapped in a `try/catch` block.
- Implemented a standard sleep function leveraging Node's `setTimeout` Promise wrapper.
- Attempts `POST` requests to `WEBHOOK_URL` when task status changes to `completed`. Wait times multiply per attempt (2s, 4s, 8s) if requests throw `ECONNREFUSED` or server errors.

---

## ✅ Prerequisites

Make sure you have the following installed:

- [Node.js ≥ 18](https://nodejs.org/)
- [npm](https://www.npmjs.com/)
- [Docker & Docker Compose](https://docs.docker.com/compose/) *(for database containers)*

---

## 🚀 Setup & Run Locally

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd backend-intern-CONVERSELY
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Copy the example below into a `.env` file at the project root:

```env
PORT=3000

# JWT
JWT_SECRET=your_super_secret_key_change_this
JWT_EXPIRES_IN=7d

# PostgreSQL
PG_HOST=localhost
PG_PORT=5432
PG_USER=postgres
PG_PASSWORD=yourpassword
PG_DATABASE=taskmanager

# MongoDB
MONGO_URL=mongodb://localhost:27017/taskmanager
```

> ⚠️ **Never commit your real `.env` to version control.**

### 4. Start the databases

The project ships with a `docker-compose.yml` that spins up both PostgreSQL and MongoDB:

```bash
docker compose up -d
```

This starts:
| Container              | Port  | Description          |
|------------------------|-------|----------------------|
| `taskmanager_postgres` | 5432  | PostgreSQL 15 DB     |
| `taskmanager_mongo`    | 27017 | MongoDB 7 DB         |

> **Note:** The Postgres credentials in `docker-compose.yml` must match `PG_USER`, `PG_PASSWORD`, and `PG_DATABASE` in your `.env`.

### 5. Run in development mode

```bash
npm run dev
```

`nodemon` watches for changes and restarts automatically.  
The server starts at **http://localhost:3000** (or the port set in `PORT`).

> **Database schema**: Sequelize auto-syncs the `Users` table on startup (`sequelize.sync({ force: true })`). MongoDB collections are created on first insert.

### 6. Build & run production bundle

```bash
npm run start
```

This compiles TypeScript to `dist/` and runs the compiled output.

---

## 🌍 Environment Variables

| Variable        | Description                              | Example                               |
|-----------------|------------------------------------------|---------------------------------------|
| `PORT`          | HTTP port for the API server             | `3000`                                |
| `JWT_SECRET`    | Secret key used to sign/verify JWTs      | `my_very_secret_key`                  |
| `JWT_EXPIRES_IN`| Token lifetime                           | `7d`                                  |
| `PG_HOST`       | PostgreSQL host                          | `localhost`                           |
| `PG_PORT`       | PostgreSQL port                          | `5432`                                |
| `PG_USER`       | PostgreSQL username                      | `postgres`                            |
| `PG_PASSWORD`   | PostgreSQL password                      | `yourpassword`                        |
| `PG_DATABASE`   | PostgreSQL database name                 | `taskmanager`                         |
| `MONGO_URL`     | MongoDB connection string                | `mongodb://localhost:27017/taskmanager`|
| `WEBHOOK_URL`     | URL for the simulated external analytics webhook | `https://webhook.site/my-uid`|

---

## 📖 API Documentation

**Base URL:** `http://localhost:3000`

All request and response bodies use `Content-Type: application/json`.  
Protected routes require the header:

```
Authorization: Bearer <your_jwt_token>
```

---

### Auth Endpoints

#### `POST /api/auth/register`

Registers a new user.

**Request Body:**

```json
{
  "email": "user@example.com",
  "password": "secret123"
}
```

| Field      | Type   | Required | Rules                   |
|------------|--------|----------|-------------------------|
| `email`    | string | ✅       | Must be a valid email   |
| `password` | string | ✅       | Minimum 6 characters    |

**Success Response — `201 Created`:**

```json
{
  "message": "User registered successfully",
  "user": {
    "id": "a3f2d1e4-...",
    "email": "user@example.com"
  }
}
```

**Error Responses:**

| Status | Condition                      | Body                                          |
|--------|--------------------------------|-----------------------------------------------|
| `400`  | Validation failure             | `{ "error": "\"email\" must be a valid email" }` |
| `409`  | Email already exists           | `{ "message": "Email already in use" }`       |

---

#### `POST /api/auth/login`

Authenticates a user and returns a JWT.

**Request Body:**

```json
{
  "email": "user@example.com",
  "password": "secret123"
}
```

**Success Response — `200 OK`:**

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Error Responses:**

| Status | Condition                       | Body                                      |
|--------|---------------------------------|-------------------------------------------|
| `401`  | Wrong email or password         | `{ "error": "Invalid email or password" }`|

---

#### `GET /api/auth/profile` 🔒

Returns the profile of the currently authenticated user.

**Headers:** `Authorization: Bearer <token>`

**Success Response — `200 OK`:**

```json
{
  "id": "a3f2d1e4-...",
  "email": "user@example.com"
}
```

**Error Responses:**

| Status | Condition                  | Body                                        |
|--------|----------------------------|---------------------------------------------|
| `401`  | No token / invalid token   | `{ "message": "No token provided" }`        |

---

### Task Endpoints

> All task endpoints require `Authorization: Bearer <token>`.

---

#### `POST /api/tasks` 🔒

Creates a new task for the authenticated user.

**Request Body:**

```json
{
  "title": "Finish project report",
  "description": "Complete the Q2 report by EOD",
  "dueDate": "2026-04-30T00:00:00.000Z",
  "status": "pending"
}
```

| Field         | Type   | Required | Rules                               |
|---------------|--------|----------|-------------------------------------|
| `title`       | string | ✅       | Any non-empty string                |
| `description` | string | ❌       | Optional                            |
| `dueDate`     | string | ✅       | ISO 8601 date (`YYYY-MM-DDTHH:mm:ssZ`) |
| `status`      | string | ❌       | `"pending"` or `"completed"` (default: `"pending"`) |
| `categoryId`  | string | ❌       | MongoDB ObjectId referencing a Category |
| `tagIds`      | array  | ❌       | Array of MongoDB ObjectIds referencing Tags |

**Success Response — `201 Created`:**

```json
{
  "_id": "6620f3c2e4b012345abcdef0",
  "userId": "a3f2d1e4-...",
  "title": "Finish project report",
  "description": "Complete the Q2 report by EOD",
  "dueDate": "2026-04-30T00:00:00.000Z",
  "status": "pending",
  "createdAt": "2026-04-16T10:00:00.000Z",
  "updatedAt": "2026-04-16T10:00:00.000Z"
}
```

**Error Responses:**

| Status | Condition            | Body                                        |
|--------|----------------------|---------------------------------------------|
| `400`  | Validation failure   | `{ "error": "\"title\" is required" }`      |
| `401`  | Unauthenticated      | `{ "message": "No token provided" }`        |

---

#### `GET /api/tasks` 🔒

Returns all tasks belonging to the authenticated user.

**Query Parameters (Optional):**
- `?category=<categoryId>` to filter by a specific Category
- `?tags=<tagId1>,<tagId2>` to filter by one or more Tags (returns tasks containing any of the provided tags)

**Success Response — `200 OK`:**

```json
[
  {
    "_id": "6620f3c2e4b012345abcdef0",
    "userId": "a3f2d1e4-...",
    "title": "Finish project report",
    "description": "Complete the Q2 report by EOD",
    "dueDate": "2026-04-30T00:00:00.000Z",
    "status": "pending",
    "createdAt": "2026-04-16T10:00:00.000Z",
    "updatedAt": "2026-04-16T10:00:00.000Z"
  }
]
```

> Returns an empty array `[]` if the user has no tasks.

---

#### `GET /api/tasks/:id` 🔒

Returns a single task by its MongoDB `_id`.

**URL Params:** `id` — the task's `_id`

**Success Response — `200 OK`:**

```json
{
  "_id": "6620f3c2e4b012345abcdef0",
  "userId": "a3f2d1e4-...",
  "title": "Finish project report",
  "dueDate": "2026-04-30T00:00:00.000Z",
  "status": "pending",
  "createdAt": "2026-04-16T10:00:00.000Z",
  "updatedAt": "2026-04-16T10:00:00.000Z"
}
```

**Error Responses:**

| Status | Condition                          | Body                           |
|--------|------------------------------------|-------------------------------|
| `404`  | Task doesn't exist                 | `{ "message": "Task not found" }` |
| `403`  | Task belongs to another user       | `{ "message": "Forbidden" }`  |

---

#### `PATCH /api/tasks/:id` 🔒

Partially updates a task. All fields are optional.

**URL Params:** `id` — the task's `_id`

**Request Body (all fields optional):**

```json
{
  "title": "Updated title",
  "status": "completed"
}
```

| Field         | Type   | Required | Rules                               |
|---------------|--------|----------|-------------------------------------|
| `title`       | string | ❌       | Any non-empty string                |
| `description` | string | ❌       | Optional                            |
| `dueDate`     | string | ❌       | ISO 8601 date                       |
| `status`      | string | ❌       | `"pending"` or `"completed"`        |
| `categoryId`  | string | ❌       | MongoDB ObjectId referencing a Category |
| `tagIds`      | array  | ❌       | Array of MongoDB ObjectIds referencing Tags |

**Success Response — `200 OK`:**

```json
{
  "_id": "6620f3c2e4b012345abcdef0",
  "userId": "a3f2d1e4-...",
  "title": "Updated title",
  "dueDate": "2026-04-30T00:00:00.000Z",
  "status": "completed",
  "createdAt": "2026-04-16T10:00:00.000Z",
  "updatedAt": "2026-04-16T12:00:00.000Z"
}
```

**Error Responses:**

| Status | Condition                    | Body                                               |
|--------|------------------------------|----------------------------------------------------|
| `400`  | Invalid field value          | `{ "error": "\"status\" must be one of [pending, completed]" }` |
| `403`  | Task belongs to another user | `{ "message": "Forbidden" }`                       |
| `404`  | Task not found               | `{ "message": "Task not found" }`                  |

---

#### `DELETE /api/tasks/:id` 🔒

Deletes a task by its `_id`.

**URL Params:** `id` — the task's `_id`

**Success Response — `200 OK`:**

```json
{
  "message": "Task deleted successfully"
}
```

**Error Responses:**

| Status | Condition                    | Body                                |
|--------|------------------------------|-------------------------------------|
| `403`  | Task belongs to another user | `{ "message": "Forbidden" }`        |
| `404`  | Task not found               | `{ "message": "Task not found" }`   |

---

### Category Endpoints 🔒

*Requires `Authorization: Bearer <token>`*

- `POST /api/categories` — Create a new category (`body: { "name": "Work" }`)
- `GET /api/categories` — Get all user categories
- `PATCH /api/categories/:id` — Update category
- `DELETE /api/categories/:id` — Delete category

### Tag Endpoints 🔒

*Requires `Authorization: Bearer <token>`*

- `POST /api/tags` — Create a new tag (`body: { "name": "Urgent" }`)
- `GET /api/tags` — Get all user tags
- `PATCH /api/tags/:id` — Update tag
- `DELETE /api/tags/:id` — Delete tag

---

## 🛡 Data Validation & Error Handling

### Validation (Joi)

Request bodies are validated by Joi schemas **before** reaching the controller:

- **Register:** `email` must be a valid email, `password` must be ≥ 6 chars.
- **Create Task:** `title` (required), `dueDate` (required, ISO 8601), `status` (enum: `pending`/`completed`, default `pending`), `description` (optional).
- **Update Task:** Same as create but all fields optional.

On failure, the validator immediately returns `400 Bad Request` with the first failing message.

### Error Handling (centralised middleware)

`errorMiddleware` categorises errors thrown anywhere in the app:

| Error Type                   | HTTP Status | Response Body                              |
|------------------------------|-------------|--------------------------------------------|
| Sequelize `UniqueConstraintError` | `409`  | `{ "message": "Email already in use" }`    |
| Sequelize `ValidationError`  | `400`       | `{ "message": "<Sequelize message>" }`     |
| Custom error with `.status`  | `.status`   | `{ "message": "<error.message>" }`         |
| Any other error              | `500`       | `{ "message": "Internal Server Error" }`   |

### Authorization Guard

`authMiddleware` rejects requests lacking a valid Bearer token with `401`. Task controllers add a second check: if the task's `userId` doesn't match the JWT's `id`, the response is `403 Forbidden`—even if the token itself is valid.

---