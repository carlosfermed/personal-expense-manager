# Personal Expenses REST API

Backend API for tracking personal expenses. The current feature set implements the initial project foundation, authentication, category management, expense lifecycle management, expense filtering, and monthly spending reports with TypeScript, Express, Prisma, PostgreSQL, JWT access tokens, integration testing, and Docker Compose.

## Stack

- Node.js
- TypeScript
- Express
- Prisma
- PostgreSQL through Docker Compose
- Zod
- bcrypt
- JSON Web Tokens
- Vitest
- Supertest

## Requirements

- Node.js
- npm
- Docker and Docker Compose

## Installation

```bash
npm install
```

Create a local `.env` file with the required environment variables listed below.

## Development

Start PostgreSQL:

```bash
docker compose up -d
```

Start the API in watch mode:

```bash
npm run dev
```

The server uses `PORT` when provided and defaults to `3000`.

Required environment variables:

```text
NODE_ENV
PORT
DATABASE_URL
JWT_SECRET
JWT_EXPIRES_IN
```

Example development database URL:

```text
postgresql://perexmanager:perexmanager@localhost:5432/perexmanager_dev
```

Example test database URL:

```text
postgresql://perexmanager:perexmanager@localhost:5432/perexmanager_test
```

The Docker initialization script creates `perexmanager_test` for fresh PostgreSQL volumes. If the Docker volume already existed before this feature, create the test database manually or recreate the volume before running integration tests.

## Database

Generate Prisma Client:

```bash
npm run prisma:generate
```

Prisma Client is generated as ESM TypeScript into `src/generated/prisma`. The generated client is ignored by git and should be regenerated locally.

Apply migrations in development:

```bash
npm run prisma:migrate
```

Apply committed migrations:

```bash
npm run prisma:migrate:deploy
```

Seed the development database with demo users and categories:

```bash
npm run db:seed
```

The seed command is idempotent and creates three demo users:

```text
demo.alba@example.com
demo.bruno@example.com
demo.carla@example.com
```

All demo users use `Password123!` as their password. The command refuses to run when `NODE_ENV` is `production`.

## Scripts

```bash
npm run dev
npm run build
npm run start
npm run prisma:generate
npm run prisma:migrate
npm run prisma:migrate:deploy
npm run db:seed
npm run typecheck
npm run test
```

`npm run build`, `npm run typecheck`, and `npm run test` run Prisma Client generation before executing their main command.

The project does not currently define a linting command. Until a linter is introduced through a documented change, verification uses the TypeScript check, tests, and relevant Prisma migration commands.

## Continuous Integration

GitHub Actions runs the project CI workflow on pull requests and pushes to `main`.

The workflow installs dependencies with `npm ci`, starts PostgreSQL, applies committed Prisma migrations, and runs:

```bash
npm run typecheck
npm run build
npm run test
```

## Endpoint Summary

```text
GET /health
POST /api/v1/auth/register
POST /api/v1/auth/login
GET /api/v1/auth/me
POST /api/v1/categories
GET /api/v1/categories
PATCH /api/v1/categories/:id
DELETE /api/v1/categories/:id
POST /api/v1/expenses
GET /api/v1/expenses
GET /api/v1/expenses/:id
PATCH /api/v1/expenses/:id
DELETE /api/v1/expenses/:id
GET /api/v1/reports/monthly-summary
```

Health response:

```json
{
  "status": "ok"
}
```

Register:

```http
POST /api/v1/auth/register
Content-Type: application/json
```

```json
{
  "email": "user@example.com",
  "password": "secure123"
}
```

Successful response: `201 Created`

```json
{
  "data": {
    "user": {
      "id": "user-id",
      "email": "user@example.com",
      "createdAt": "2026-06-20T10:00:00.000Z"
    },
    "accessToken": "jwt-token"
  }
}
```

Login:

```http
POST /api/v1/auth/login
Content-Type: application/json
```

```json
{
  "email": "user@example.com",
  "password": "secure123"
}
```

Successful response: `200 OK`

```json
{
  "data": {
    "user": {
      "id": "user-id",
      "email": "user@example.com",
      "createdAt": "2026-06-20T10:00:00.000Z"
    },
    "accessToken": "jwt-token"
  }
}
```

Current authenticated user:

```http
GET /api/v1/auth/me
Authorization: Bearer jwt-token
```

Successful response: `200 OK`

```json
{
  "data": {
    "user": {
      "id": "user-id",
      "email": "user@example.com",
      "createdAt": "2026-06-20T10:00:00.000Z"
    }
  }
}
```

Protected requests authenticate with:

```text
Authorization: Bearer <access-token>
```

Create category:

```http
POST /api/v1/categories
Authorization: Bearer jwt-token
Content-Type: application/json
```

```json
{
  "name": "Food"
}
```

Successful response: `201 Created`

```json
{
  "data": {
    "category": {
      "id": "category-id",
      "name": "Food",
      "createdAt": "2026-07-10T10:00:00.000Z",
      "updatedAt": "2026-07-10T10:00:00.000Z"
    }
  }
}
```

List categories:

```http
GET /api/v1/categories
Authorization: Bearer jwt-token
```

Successful response: `200 OK`

```json
{
  "data": {
    "categories": [
      {
        "id": "category-id",
        "name": "Food",
        "createdAt": "2026-07-10T10:00:00.000Z",
        "updatedAt": "2026-07-10T10:00:00.000Z"
      }
    ]
  }
}
```

Update category:

```http
PATCH /api/v1/categories/category-id
Authorization: Bearer jwt-token
Content-Type: application/json
```

```json
{
  "name": "Groceries"
}
```

Successful response: `200 OK`

```json
{
  "data": {
    "category": {
      "id": "category-id",
      "name": "Groceries",
      "createdAt": "2026-07-10T10:00:00.000Z",
      "updatedAt": "2026-07-10T10:05:00.000Z"
    }
  }
}
```

Delete category:

```http
DELETE /api/v1/categories/category-id
Authorization: Bearer jwt-token
```

Successful response: `204 No Content`

Category names are trimmed and normalized to sentence case before persistence and responses. Names must be unique per authenticated user, but different users may use the same category name. Category ownership failures return `404 Not Found`, and deleting a category that is used by existing expenses returns `409 Conflict`.

Create expense:

```http
POST /api/v1/expenses
Authorization: Bearer jwt-token
Content-Type: application/json
```

```json
{
  "title": "Lunch",
  "amount": "12.50",
  "date": "2026-07-10",
  "categoryId": "category-id",
  "description": "Team lunch"
}
```

Successful response: `201 Created`

```json
{
  "data": {
    "expense": {
      "id": "expense-id",
      "title": "Lunch",
      "amount": "12.50",
      "date": "2026-07-10",
      "description": "Team lunch",
      "category": {
        "id": "category-id",
        "name": "Food"
      },
      "createdAt": "2026-07-10T10:00:00.000Z",
      "updatedAt": "2026-07-10T10:00:00.000Z"
    }
  }
}
```

List expenses:

```http
GET /api/v1/expenses?page=1&limit=20&startDate=2026-07-01&endDate=2026-07-31&categoryId=category-id&minAmount=10&maxAmount=100
Authorization: Bearer jwt-token
```

Successful response: `200 OK`

```json
{
  "data": [
    {
      "id": "expense-id",
      "title": "Lunch",
      "amount": "12.50",
      "date": "2026-07-10",
      "description": "Team lunch",
      "category": {
        "id": "category-id",
        "name": "Food"
      },
      "createdAt": "2026-07-10T10:00:00.000Z",
      "updatedAt": "2026-07-10T10:00:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "totalItems": 1,
    "totalPages": 1
  }
}
```

Get expense:

```http
GET /api/v1/expenses/expense-id
Authorization: Bearer jwt-token
```

Successful response: `200 OK`

```json
{
  "data": {
    "expense": {
      "id": "expense-id",
      "title": "Lunch",
      "amount": "12.50",
      "date": "2026-07-10",
      "description": "Team lunch",
      "category": {
        "id": "category-id",
        "name": "Food"
      },
      "createdAt": "2026-07-10T10:00:00.000Z",
      "updatedAt": "2026-07-10T10:00:00.000Z"
    }
  }
}
```

Update expense:

```http
PATCH /api/v1/expenses/expense-id
Authorization: Bearer jwt-token
Content-Type: application/json
```

```json
{
  "title": "Groceries",
  "amount": "24.90",
  "date": "2026-07-11",
  "categoryId": "category-id",
  "description": null
}
```

Successful response: `200 OK`

```json
{
  "data": {
    "expense": {
      "id": "expense-id",
      "title": "Groceries",
      "amount": "24.90",
      "date": "2026-07-11",
      "description": null,
      "category": {
        "id": "category-id",
        "name": "Food"
      },
      "createdAt": "2026-07-10T10:00:00.000Z",
      "updatedAt": "2026-07-11T10:05:00.000Z"
    }
  }
}
```

Delete expense:

```http
DELETE /api/v1/expenses/expense-id
Authorization: Bearer jwt-token
```

Successful response: `204 No Content`

Expense titles and descriptions are trimmed before persistence. Empty descriptions are stored and returned as `null`. Amounts must be greater than zero with at most two decimal places and are returned as decimal strings with two decimal places. Dates must use `YYYY-MM-DD` and full date-time strings are rejected. Expenses always belong to the authenticated user, and category or expense ownership failures return `404 Not Found`.

Expense listing supports `page` and `limit` query parameters. Defaults are `page=1` and `limit=20`; `limit` must be between `1` and `100`.

Expense listing also supports filters on the same endpoint. `startDate` and `endDate` filter by inclusive expense date bounds in `YYYY-MM-DD` format. `categoryId` filters by category. `minAmount` and `maxAmount` filter by inclusive amount bounds using positive decimal values with at most two decimal places. Filters can be combined with pagination, and results remain ordered by expense date descending. Filtering by a missing or not-owned category returns an empty paginated list. Invalid filters and unknown query parameters return validation errors.

Monthly summary report:

```http
GET /api/v1/reports/monthly-summary?year=2026&month=8
Authorization: Bearer jwt-token
```

Successful response: `200 OK`

```json
{
  "data": {
    "year": 2026,
    "month": 8,
    "totalAmount": "452.30",
    "expenseCount": 18,
    "byCategory": [
      {
        "categoryId": "category-id",
        "categoryName": "Food",
        "totalAmount": "180.20",
        "expenseCount": 7
      }
    ]
  }
}
```

The monthly summary requires bearer-token authentication and includes only expenses owned by the authenticated user. `year` is required and must be an integer from `1970` through `9999`; `month` is required and must be an integer from `1` through `12`. Unknown query parameters return validation errors.

The selected month includes expenses from the first day through the last day of that month. The response returns aggregate data only, not individual expense records. `totalAmount` and each category `totalAmount` are decimal strings with two places. `byCategory` excludes categories with no matching expenses and is ordered by category total descending, then category name ascending when totals tie.

Empty month response:

```json
{
  "data": {
    "year": 2026,
    "month": 8,
    "totalAmount": "0.00",
    "expenseCount": 0,
    "byCategory": []
  }
}
```

## Technical Decisions

- `src/app.ts` creates and exports the Express app for integration tests.
- `src/server.ts` only starts the HTTP server.
- The project runs as ESM.
- Prisma Client uses the Prisma 7 `prisma-client` generator with `moduleFormat = "esm"`.
- The generated Prisma Client is imported from `src/generated/prisma`.
- Prisma access is encapsulated behind repositories.
- Auth services keep password hashing, token creation, and public response shaping outside controllers.
- Category services normalize names, enforce per-user uniqueness, and scope reads and writes by authenticated `userId`.
- Expense services enforce category ownership, expense ownership, filtering, input normalization, and stable amount/date response formatting.
- Report services aggregate authenticated user expenses by selected month and return stable decimal string totals.
- Tests call the Express app directly with Supertest.
- PostgreSQL is available locally through `docker-compose.yml`.

## Known Limitations

- Weekly reports, yearly reports, custom-range reports, refresh tokens, logout, password recovery, email verification, OAuth, roles, and profile management are out of scope for the current feature set.
