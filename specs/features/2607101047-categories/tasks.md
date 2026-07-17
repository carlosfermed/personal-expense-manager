# Categories Tasks

## Spec Review

* [ ] Review the category feature spec.
* [x] Resolve open questions about category name normalization, length, case sensitivity, and list ordering.
* [ ] Move the feature status to `approved` before implementation.

## Persistence

* [ ] Add the `Category` model.
* [ ] Add the `userId` field and required `User` relation.
* [ ] Add the `name` field.
* [ ] Add `createdAt` and `updatedAt` timestamps.
* [ ] Add the `unique(userId, name)` database constraint.
* [ ] Configure restrictive delete behavior where practical.
* [ ] Create and apply the category database migration.
* [ ] Verify that the schema and generated database client are up to date.

## Domain and Application Logic

* [ ] Add category DTO and response mapper.
* [ ] Add category repository methods scoped by `userId`.
* [ ] Implement category creation for the authenticated user.
* [ ] Implement category listing for the authenticated user.
* [ ] Implement category update for the authenticated user.
* [ ] Implement category deletion for the authenticated user.
* [ ] Normalize category names before persistence and comparison.
* [ ] Reject duplicate normalized category names for the same user.
* [ ] Allow duplicate category names across different users.
* [ ] Return not found for missing or not-owned categories.
* [ ] Reject deletion of categories used by existing expenses.

## HTTP Layer

* [ ] Add category request body validation schemas.
* [ ] Add category route param validation schemas.
* [ ] Implement `POST /api/v1/categories`.
* [ ] Implement `GET /api/v1/categories`.
* [ ] Implement `PATCH /api/v1/categories/:id`.
* [ ] Implement `DELETE /api/v1/categories/:id`.
* [ ] Protect all category routes with authentication middleware.
* [ ] Map validation, authentication, not found, duplicate-name, and used-category errors to the standard API error format.

## Tests

* [ ] Test successful category creation.
* [ ] Test category creation validation failures.
* [ ] Test category name normalization on creation.
* [ ] Test category creation without valid authentication.
* [ ] Test duplicate category creation for the same user.
* [ ] Test duplicate category creation with case-only variants for the same user.
* [ ] Test that different users can create categories with the same name.
* [ ] Test category listing for the authenticated user.
* [ ] Test that category listing excludes other users' categories.
* [ ] Test that category listing is ordered alphabetically by normalized name from A to Z.
* [ ] Test successful category update.
* [ ] Test category update validation failures.
* [ ] Test category name normalization on update.
* [ ] Test category update without valid authentication.
* [ ] Test category update for another user's category.
* [ ] Test category update to a duplicate name for the same user.
* [ ] Test category update to a case-only duplicate for the same user.
* [ ] Test category update to a name used by a different user.
* [ ] Test successful category deletion.
* [ ] Test category deletion without valid authentication.
* [ ] Test category deletion for another user's category.
* [ ] Test category deletion for a category used by existing expenses.
* [ ] Verify category tests are isolated and order-independent.

## Documentation and Verification

* [ ] Document category endpoints in README.
* [ ] Document category authentication requirements.
* [ ] Document category duplicate-name, ownership, and used-category deletion behavior.
* [ ] Run database migration validation.
* [ ] Run the complete test suite.
* [ ] Run the TypeScript check.
