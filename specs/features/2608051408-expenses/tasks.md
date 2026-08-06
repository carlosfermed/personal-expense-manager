# Expenses Tasks

## Spec Review

* [x] Review the expense feature spec.
* [x] Resolve open questions about expense lifecycle scope, validation, formatting, and pagination.
* [x] Move the feature status to `approved` before implementation.

## Persistence

* [x] Confirm the existing `Expense` Prisma model matches the feature requirements.
* [x] Add or update the persistence model only if a documented mismatch is found.
* [x] Create and apply an expense database migration only if the persistence model changes.
* [x] Verify that the schema and generated database client are up to date.

## Domain and Application Logic

* [x] Add expense DTO and response mapper.
* [x] Add expense repository methods scoped by `userId`.
* [x] Include category summary data in expense reads.
* [x] Implement expense creation for the authenticated user.
* [x] Implement expense listing for the authenticated user.
* [x] Implement expense retrieval by ID for the authenticated user.
* [x] Implement expense update for the authenticated user.
* [x] Implement expense deletion for the authenticated user.
* [x] Verify category ownership during expense creation.
* [x] Verify category ownership when an expense update changes `categoryId`.
* [x] Return not found for missing or not-owned expenses.
* [x] Return not found for missing or not-owned categories used by create or update.
* [x] Normalize title input before persistence.
* [x] Normalize description input before persistence.
* [x] Normalize empty descriptions to `null`.
* [x] Format response amounts as decimal strings with two decimal places.
* [x] Format response dates as `YYYY-MM-DD`.
* [x] Implement expense list pagination.

## HTTP Layer

* [x] Add expense request body validation schemas.
* [x] Add expense route param validation schemas.
* [x] Add expense query validation schemas for pagination.
* [x] Implement `POST /api/v1/expenses`.
* [x] Implement `GET /api/v1/expenses`.
* [x] Implement `GET /api/v1/expenses/:id`.
* [x] Implement `PATCH /api/v1/expenses/:id`.
* [x] Implement `DELETE /api/v1/expenses/:id`.
* [x] Protect all expense routes with authentication middleware.
* [x] Mount expense routes under `/api/v1/expenses`.
* [x] Map validation, authentication, not found, and internal errors to the standard API error format.

## Tests

* [x] Test successful expense creation.
* [x] Test expense creation validation failures.
* [x] Test expense creation without valid authentication.
* [x] Test expense creation with a missing category.
* [x] Test expense creation with another user's category.
* [x] Test expense title trimming.
* [x] Test expense description trimming.
* [x] Test empty description normalization to `null`.
* [x] Test response amount formatting.
* [x] Test response date formatting.
* [x] Test successful expense listing.
* [x] Test expense listing excludes other users' expenses.
* [x] Test expense listing is ordered by expense date descending.
* [x] Test expense listing default pagination.
* [x] Test expense listing custom pagination.
* [x] Test expense listing invalid pagination values.
* [x] Test successful expense retrieval by ID.
* [x] Test expense retrieval without valid authentication.
* [x] Test expense retrieval for another user's expense.
* [x] Test expense retrieval for a missing expense.
* [x] Test successful expense update.
* [x] Test expense update validation failures.
* [x] Test expense update with no supported fields.
* [x] Test expense update without valid authentication.
* [x] Test expense update for another user's expense.
* [x] Test expense update to another user's category.
* [x] Test successful expense deletion.
* [x] Test expense deletion without valid authentication.
* [x] Test expense deletion for another user's expense.
* [x] Test expense deletion for a missing expense.
* [x] Verify expense tests are isolated and order-independent.

## Documentation and Verification

* [x] Document expense endpoints in README.
* [x] Document expense authentication requirements.
* [x] Document amount and date formatting behavior.
* [x] Document category and expense ownership behavior.
* [x] Document expense list pagination behavior.
* [x] Run database migration validation when relevant.
* [x] Run the complete test suite.
* [x] Run the TypeScript check.

Migration validation note: this feature did not change the Prisma schema, so no expense migration was required. `npm run prisma:status:test` and `npm run prisma:migrate:test` were attempted anyway, but both failed with Prisma `Schema engine error` before returning migration details.
