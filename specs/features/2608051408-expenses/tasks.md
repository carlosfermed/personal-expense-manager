# Expenses Tasks

## Spec Review

* [ ] Review the expense feature spec.
* [ ] Resolve open questions about expense lifecycle scope, validation, formatting, and pagination.
* [ ] Move the feature status to `approved` before implementation.

## Persistence

* [ ] Confirm the existing `Expense` Prisma model matches the feature requirements.
* [ ] Add or update the persistence model only if a documented mismatch is found.
* [ ] Create and apply an expense database migration only if the persistence model changes.
* [ ] Verify that the schema and generated database client are up to date.

## Domain and Application Logic

* [ ] Add expense DTO and response mapper.
* [ ] Add expense repository methods scoped by `userId`.
* [ ] Include category summary data in expense reads.
* [ ] Implement expense creation for the authenticated user.
* [ ] Implement expense listing for the authenticated user.
* [ ] Implement expense retrieval by ID for the authenticated user.
* [ ] Implement expense update for the authenticated user.
* [ ] Implement expense deletion for the authenticated user.
* [ ] Verify category ownership during expense creation.
* [ ] Verify category ownership when an expense update changes `categoryId`.
* [ ] Return not found for missing or not-owned expenses.
* [ ] Return not found for missing or not-owned categories used by create or update.
* [ ] Normalize title input before persistence.
* [ ] Normalize description input before persistence.
* [ ] Normalize empty descriptions to `null`.
* [ ] Format response amounts as decimal strings with two decimal places.
* [ ] Format response dates as `YYYY-MM-DD`.
* [ ] Implement expense list pagination.

## HTTP Layer

* [ ] Add expense request body validation schemas.
* [ ] Add expense route param validation schemas.
* [ ] Add expense query validation schemas for pagination.
* [ ] Implement `POST /api/v1/expenses`.
* [ ] Implement `GET /api/v1/expenses`.
* [ ] Implement `GET /api/v1/expenses/:id`.
* [ ] Implement `PATCH /api/v1/expenses/:id`.
* [ ] Implement `DELETE /api/v1/expenses/:id`.
* [ ] Protect all expense routes with authentication middleware.
* [ ] Mount expense routes under `/api/v1/expenses`.
* [ ] Map validation, authentication, not found, and internal errors to the standard API error format.

## Tests

* [ ] Test successful expense creation.
* [ ] Test expense creation validation failures.
* [ ] Test expense creation without valid authentication.
* [ ] Test expense creation with a missing category.
* [ ] Test expense creation with another user's category.
* [ ] Test expense title trimming.
* [ ] Test expense description trimming.
* [ ] Test empty description normalization to `null`.
* [ ] Test response amount formatting.
* [ ] Test response date formatting.
* [ ] Test successful expense listing.
* [ ] Test expense listing excludes other users' expenses.
* [ ] Test expense listing is ordered by expense date descending.
* [ ] Test expense listing default pagination.
* [ ] Test expense listing custom pagination.
* [ ] Test expense listing invalid pagination values.
* [ ] Test successful expense retrieval by ID.
* [ ] Test expense retrieval without valid authentication.
* [ ] Test expense retrieval for another user's expense.
* [ ] Test expense retrieval for a missing expense.
* [ ] Test successful expense update.
* [ ] Test expense update validation failures.
* [ ] Test expense update with no supported fields.
* [ ] Test expense update without valid authentication.
* [ ] Test expense update for another user's expense.
* [ ] Test expense update to another user's category.
* [ ] Test successful expense deletion.
* [ ] Test expense deletion without valid authentication.
* [ ] Test expense deletion for another user's expense.
* [ ] Test expense deletion for a missing expense.
* [ ] Verify expense tests are isolated and order-independent.

## Documentation and Verification

* [ ] Document expense endpoints in README.
* [ ] Document expense authentication requirements.
* [ ] Document amount and date formatting behavior.
* [ ] Document category and expense ownership behavior.
* [ ] Document expense list pagination behavior.
* [ ] Run database migration validation when relevant.
* [ ] Run the complete test suite.
* [ ] Run the TypeScript check.
