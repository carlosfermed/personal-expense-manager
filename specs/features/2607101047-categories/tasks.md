# Categories Tasks

## Spec Review

* [x] Review the category feature spec.
* [x] Resolve open questions about category name normalization, length, case sensitivity, and list ordering.
* [x] Move the feature status to `approved` before implementation.

## Persistence

* [x] Add the `Category` model.
* [x] Add the `userId` field and required `User` relation.
* [x] Add the `name` field.
* [x] Add `createdAt` and `updatedAt` timestamps.
* [x] Add the `unique(userId, name)` database constraint.
* [x] Configure restrictive delete behavior where practical.
* [x] Create and apply the category database migration.
* [x] Verify that the schema and generated database client are up to date.

## Domain and Application Logic

* [x] Add category DTO and response mapper.
* [x] Add category repository methods scoped by `userId`.
* [x] Implement category creation for the authenticated user.
* [x] Implement category listing for the authenticated user.
* [x] Implement category update for the authenticated user.
* [x] Implement category deletion for the authenticated user.
* [x] Normalize category names before persistence and comparison.
* [x] Reject duplicate normalized category names for the same user.
* [x] Allow duplicate category names across different users.
* [x] Return not found for missing or not-owned categories.
* [x] Reject deletion of categories used by existing expenses.

## HTTP Layer

* [x] Add category request body validation schemas.
* [x] Add category route param validation schemas.
* [x] Implement `POST /api/v1/categories`.
* [x] Implement `GET /api/v1/categories`.
* [x] Implement `PATCH /api/v1/categories/:id`.
* [x] Implement `DELETE /api/v1/categories/:id`.
* [x] Protect all category routes with authentication middleware.
* [x] Map validation, authentication, not found, duplicate-name, and used-category errors to the standard API error format.

## Tests

* [x] Test successful category creation.
* [x] Test category creation validation failures.
* [x] Test category name normalization on creation.
* [x] Test category creation without valid authentication.
* [x] Test duplicate category creation for the same user.
* [x] Test duplicate category creation with case-only variants for the same user.
* [x] Test that different users can create categories with the same name.
* [x] Test category listing for the authenticated user.
* [x] Test that category listing excludes other users' categories.
* [x] Test that category listing is ordered alphabetically by normalized name from A to Z.
* [x] Test successful category update.
* [x] Test category update validation failures.
* [x] Test category name normalization on update.
* [x] Test category update without valid authentication.
* [x] Test category update for another user's category.
* [x] Test category update to a duplicate name for the same user.
* [x] Test category update to a case-only duplicate for the same user.
* [x] Test category update to a name used by a different user.
* [x] Test successful category deletion.
* [x] Test category deletion without valid authentication.
* [x] Test category deletion for another user's category.
* [x] Test category deletion for a category used by existing expenses.
* [x] Verify category tests are isolated and order-independent.

## Documentation and Verification

* [x] Document category endpoints in README.
* [x] Document category authentication requirements.
* [x] Document category duplicate-name, ownership, and used-category deletion behavior.
* [x] Run database migration validation.
* [x] Run the complete test suite.
* [x] Run the TypeScript check.
