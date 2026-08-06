# Expenses Spec

Status: completed

## Goal

Allow authenticated users to create, list, retrieve, update, and delete their own personal expenses.

This feature implements the expense lifecycle behavior defined in `/specs/product-spec.md` and the expense API, validation, persistence, authorization, response mapping, pagination, and testing rules defined in `/specs/technical-spec.md`.

## Behavior

### Create Expense

* An authenticated user can create an expense.
* The expense belongs to the authenticated user.
* The expense must be assigned to an existing category owned by the authenticated user.
* Creating an expense must not accept a `userId` from the request body.
* The title is trimmed before validation and persistence.
* The description, when provided, is trimmed before validation and persistence.
* An omitted description is stored and returned as `null`.
* An empty description after trimming is treated as `null`.
* The amount is accepted as a decimal input with at most two decimal places.
* The amount must be greater than zero.
* The expense date must be a date-only value in `YYYY-MM-DD` format.

### List Expenses

* An authenticated user can list their own expenses.
* The response returns only expenses owned by the authenticated user.
* Expenses owned by other users must never be returned.
* Results are ordered by expense date in descending order by default.
* Results are paginated.
* The default pagination is `page = 1` and `limit = 20`.
* The maximum accepted `limit` is `100`.
* Expense filtering by date range, category, and amount is out of scope for this feature and will be implemented in the expense filters feature.

### Get Expense By ID

* An authenticated user can retrieve one of their own expenses by ID.
* A user cannot retrieve another user's expense.
* Retrieving a missing expense or an expense owned by another user returns a not found response.

### Update Expense

* An authenticated user can update one of their own expenses.
* A user cannot update another user's expense.
* Updating a missing expense or an expense owned by another user returns a not found response.
* The update request may include one or more supported fields.
* Supported update fields are `title`, `amount`, `date`, `categoryId`, and `description`.
* If `categoryId` is changed, the new category must exist and belong to the authenticated user.
* The title, when provided, is trimmed before validation and persistence.
* The description, when provided, is trimmed before validation and persistence.
* An omitted description field leaves the current description unchanged.
* A provided `null` description clears the current description.
* A provided empty description after trimming clears the current description.
* The amount, when provided, must remain greater than zero and have at most two decimal places.
* The date, when provided, must be a date-only value in `YYYY-MM-DD` format.
* Expense updates must not accept a `userId` from the request body.

### Delete Expense

* An authenticated user can delete one of their own expenses.
* A user cannot delete another user's expense.
* Deleting a missing expense or an expense owned by another user returns a not found response.

## Persistence

The `Expense` model already exists with:

* `id`
* `userId`
* `categoryId`
* `title`
* `amount`
* `date`
* `description`
* `createdAt`
* `updatedAt`

Rules:

* `Expense` belongs to one `User`.
* `Expense` belongs to one `Category`.
* The category must belong to the same user as the expense.
* The database stores `amount` as `Decimal / numeric(12, 2)`.
* The database stores `date` as a date-only value.
* The existing category restrictive delete behavior must continue to prevent deleting categories used by expenses.
* This feature should reuse the existing persistence model unless implementation discovers a documented mismatch with `/specs/technical-spec.md`.

## Endpoints

All endpoints are prefixed with `/api/v1`.

### `POST /api/v1/expenses`

Authentication: required.

Request body:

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

Expected errors:

* `400 Bad Request` when the request body is invalid.
* `401 Unauthorized` when authentication is missing, malformed, invalid, or expired.
* `404 Not Found` when the category does not exist or does not belong to the authenticated user.

### `GET /api/v1/expenses`

Authentication: required.

Supported query parameters:

```text
page
limit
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

Expected errors:

* `400 Bad Request` when query parameters are invalid.
* `401 Unauthorized` when authentication is missing, malformed, invalid, or expired.

### `GET /api/v1/expenses/:id`

Authentication: required.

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

Expected errors:

* `400 Bad Request` when route params are invalid.
* `401 Unauthorized` when authentication is missing, malformed, invalid, or expired.
* `404 Not Found` when the expense does not exist or does not belong to the authenticated user.

### `PATCH /api/v1/expenses/:id`

Authentication: required.

Request body:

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

Expected errors:

* `400 Bad Request` when the request body or route params are invalid.
* `401 Unauthorized` when authentication is missing, malformed, invalid, or expired.
* `404 Not Found` when the expense does not exist, the expense does not belong to the authenticated user, the new category does not exist, or the new category does not belong to the authenticated user.

### `DELETE /api/v1/expenses/:id`

Authentication: required.

Successful response: `204 No Content`

Expected errors:

* `400 Bad Request` when route params are invalid.
* `401 Unauthorized` when authentication is missing, malformed, invalid, or expired.
* `404 Not Found` when the expense does not exist or does not belong to the authenticated user.

## Validation Rules

* `title` is required on creation.
* `title`, when provided, must be a string.
* `title` is trimmed before validation.
* Trimmed `title` must be non-empty.
* Trimmed `title` must be at most 120 characters.
* `amount` is required on creation.
* `amount` may be accepted as a string or number if validation normalizes it to a decimal string before service logic.
* `amount` must be greater than zero.
* `amount` must have at most two decimal places.
* `date` is required on creation.
* `date` must use `YYYY-MM-DD` format.
* `date` must be a real calendar date.
* Full date-time strings must be rejected.
* `categoryId` is required on creation.
* `categoryId` must be a valid resource identifier according to the project's existing ID format.
* `description` is optional.
* `description`, when provided and not `null`, must be a string.
* `description` is trimmed before validation.
* Trimmed `description` must be at most 500 characters.
* `id` route params must be valid resource identifiers according to the project's existing ID format.
* `page` must be an integer greater than or equal to `1`.
* `limit` must be an integer from `1` to `100`.
* Update requests must include at least one supported field.
* Controllers and services must use `userId` from the authenticated request context, never from request body, route params, or query params.

## Security Requirements

* All expense endpoints require valid bearer-token authentication.
* All expense repository operations must be scoped by authenticated `userId`.
* Ownership failures must return `404 Not Found` to avoid revealing whether another user's expense or category exists.
* API responses must not expose internal database fields beyond the expense response contract.

## Out of Scope

* Expense filtering by date range, category, minimum amount, or maximum amount.
* Monthly spending summary.
* Category creation during expense creation.
* Multi-currency support.
* Recurring expenses.
* Receipt uploads or file storage.
* Bulk expense operations.
* Soft delete.
* Data export.
* OpenAPI/Swagger documentation.

## Resolved Decisions

* Expense lifecycle is implemented before expense filters and monthly reports.
* The existing Prisma `Expense` model is reused unless a documented mismatch is found.
* Amounts are returned as decimal strings with two decimal places.
* Dates are returned as date-only strings in `YYYY-MM-DD` format.
* List responses use the paginated response shape from `/specs/technical-spec.md`.
* Expense list ordering is by `date` descending.
* Description is nullable in responses.
* Empty description input after trimming is normalized to `null`.
* Category ownership failures during create or update return `404 Not Found`.

## Acceptance Criteria

* A valid authenticated request creates an expense for the authenticated user.
* Expense creation rejects missing or invalid title, amount, date, or category.
* Expense creation rejects a category that does not exist or does not belong to the authenticated user.
* Expense creation does not accept a request-provided `userId`.
* Expense responses include category summary data.
* Expense responses return `amount` as a decimal string.
* Expense responses return `date` as `YYYY-MM-DD`.
* An authenticated user can list only their own expenses.
* Expense listing is paginated.
* Expense listing defaults to `page = 1` and `limit = 20`.
* Expense listing rejects invalid pagination query parameters.
* Expense listing is ordered by date descending.
* An authenticated user can retrieve one of their own expenses by ID.
* Expense retrieval returns not found for missing or not-owned expenses.
* An authenticated user can update one of their own expenses.
* Expense update rejects invalid fields.
* Expense update rejects changing to a category that does not exist or does not belong to the authenticated user.
* Expense update returns not found for missing or not-owned expenses.
* An authenticated user can delete one of their own expenses.
* Expense deletion returns not found for missing or not-owned expenses.
* Protected expense routes reject missing, malformed, invalid, and expired authentication.
* Expense behavior is covered by integration tests.
* README documents expense endpoints and behavior.
* TypeScript validation and the complete test suite succeed.
