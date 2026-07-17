# Categories Spec

Status: proposed

## Goal

Allow authenticated users to create, list, update, and delete their own personal expense categories.

This feature implements the category behavior defined in `/specs/product-spec.md` and the category API, validation, persistence, authorization, and testing rules defined in `/specs/technical-spec.md`.

## Behavior

### Create Category

* An authenticated user can create a category with a name.
* The category belongs to the authenticated user.
* The category name must be unique for that user.
* Another user may create a category with the same name.
* Category creation must not accept a `userId` from the request body.

### List Categories

* An authenticated user can list their own categories.
* The response returns only categories owned by the authenticated user.
* Categories owned by other users must never be returned.

### Update Category

* An authenticated user can update the name of one of their own categories.
* The new category name must remain unique for that user.
* Another user may still use the same category name.
* A user cannot update another user's category.
* Updating a missing category or a category owned by another user returns a not found response.
* Category updates must not accept a `userId` from the request body.

### Delete Category

* An authenticated user can delete one of their own categories.
* A user cannot delete another user's category.
* Deleting a missing category or a category owned by another user returns a not found response.
* If the category is currently used by existing expenses, deletion must be rejected with a clear conflict error.

## Persistence

Add a `Category` model with:

* `id`
* `userId`
* `name`
* `createdAt`
* `updatedAt`

Rules:

* `Category` belongs to `User`.
* The database must enforce `unique(userId, name)`.
* The database should use restrictive foreign key behavior where practical so categories used by expenses cannot be deleted accidentally.

## Endpoints

All endpoints are prefixed with `/api/v1`.

### `POST /api/v1/categories`

Authentication: required.

Request body:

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

Expected errors:

* `400 Bad Request` when the request body is invalid.
* `401 Unauthorized` when authentication is missing, malformed, invalid, or expired.
* `409 Conflict` when the authenticated user already has a category with the same name.

### `GET /api/v1/categories`

Authentication: required.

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

Expected errors:

* `401 Unauthorized` when authentication is missing, malformed, invalid, or expired.

### `PATCH /api/v1/categories/:id`

Authentication: required.

Request body:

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

Expected errors:

* `400 Bad Request` when the request body or route params are invalid.
* `401 Unauthorized` when authentication is missing, malformed, invalid, or expired.
* `404 Not Found` when the category does not exist or does not belong to the authenticated user.
* `409 Conflict` when the authenticated user already has another category with the requested name.

### `DELETE /api/v1/categories/:id`

Authentication: required.

Successful response: `204 No Content`

Expected errors:

* `400 Bad Request` when the route params are invalid.
* `401 Unauthorized` when authentication is missing, malformed, invalid, or expired.
* `404 Not Found` when the category does not exist or does not belong to the authenticated user.
* `409 Conflict` when the category is used by existing expenses.

## Validation Rules

* `name` is required.
* `name` must be a non-empty string.
* `id` route params must be valid resource identifiers according to the project's existing ID format.
* Controllers and services must use `userId` from the authenticated request context, never from request body, route params, or query params.

## Security Requirements

* All category endpoints require valid bearer-token authentication.
* All category repository operations must be scoped by authenticated `userId`.
* Ownership failures must return `404 Not Found` to avoid revealing whether another user's category exists.
* API responses must not expose internal database fields beyond the category response contract.

## Out of Scope

* Default categories.
* Public or shared categories.
* Category search.
* Category pagination.
* Category sorting beyond a simple deterministic implementation.
* Category colors, icons, descriptions, or metadata.
* Bulk category operations.
* Soft delete.
* OpenAPI/Swagger documentation.

## Open Questions

* Should category names be trimmed before validation and persistence?
* Should category names have minimum or maximum length beyond being non-empty?
* Should uniqueness be case-sensitive or case-insensitive?
* Should `GET /api/v1/categories` define a specific sort order, such as alphabetical by name or creation date?

## Acceptance Criteria

* A valid authenticated request can create a category.
* Category creation stores the authenticated user's `userId`.
* Category creation rejects duplicate names for the same user.
* Category creation allows two different users to use the same category name.
* Category listing returns only categories owned by the authenticated user.
* Category listing does not return categories owned by other users.
* A valid authenticated request can update the user's own category name.
* Category update rejects duplicate names for the same user.
* Category update allows a name used by a different user.
* Category update returns not found for a category owned by another user.
* A valid authenticated request can delete the user's own unused category.
* Category deletion returns not found for a category owned by another user.
* Category deletion rejects categories used by existing expenses.
* All category endpoints reject missing, malformed, invalid, and expired authentication tokens.
* Category behavior is covered by integration tests.
* The README is updated with category endpoint documentation when this feature is implemented.
* TypeScript compilation and the complete test suite succeed when this feature is implemented.
