# Expense Filters Tasks

## Spec Review

* [x] Review the expense filters feature spec.
* [x] Confirm resolved decisions about unknown query parameters, missing categories, and range validation.
* [x] Move the feature status to `approved` before implementation.

## Validation

* [x] Add `startDate` query validation.
* [x] Add `endDate` query validation.
* [x] Add `categoryId` query validation.
* [x] Add `minAmount` query validation.
* [x] Add `maxAmount` query validation.
* [x] Preserve existing `page` and `limit` validation.
* [x] Reject `startDate` values after `endDate`.
* [x] Reject `minAmount` values greater than `maxAmount`.

## Domain and Application Logic

* [x] Extend expense list input to include filters.
* [x] Pass validated filters from controller/service to repository.
* [x] Apply date filters in ownership-scoped repository queries.
* [x] Apply category filters in ownership-scoped repository queries.
* [x] Apply amount filters in ownership-scoped repository queries.
* [x] Apply the same filters to list and count queries.
* [x] Keep filtered results ordered by expense date descending.
* [x] Keep filtered results paginated.
* [x] Keep category summary data in filtered expense responses.
* [x] Return an empty paginated list for missing or not-owned category filters.

## HTTP Layer

* [x] Support filter query parameters on `GET /api/v1/expenses`.
* [x] Keep the existing expense list response shape.
* [x] Keep the existing expense pagination response shape.
* [x] Protect filtered expense listing with authentication middleware.
* [x] Map filter validation errors to the standard API error format.

## Tests

* [x] Test filtering by `startDate`.
* [x] Test filtering by `endDate`.
* [x] Test filtering by combined date range.
* [x] Test filtering by `categoryId`.
* [x] Test filtering by `minAmount`.
* [x] Test filtering by `maxAmount`.
* [x] Test combining date, category, amount, and pagination query parameters.
* [x] Test filtered results exclude other users' expenses.
* [x] Test filtering by another user's category returns an empty list.
* [x] Test filtering by a missing category returns an empty list.
* [x] Test filtered results remain ordered by expense date descending.
* [x] Test filtered results keep the existing expense DTO shape.
* [x] Test filtered results keep the existing pagination shape.
* [x] Test invalid date filters.
* [x] Test invalid category identifier filters.
* [x] Test invalid amount filters.
* [x] Test `startDate` after `endDate`.
* [x] Test `minAmount` greater than `maxAmount`.
* [x] Test filtered expense listing without valid authentication.
* [x] Verify expense filter tests are isolated and order-independent.

## Documentation and Verification

* [x] Document expense filter query parameters in README.
* [x] Document date, category, and amount filter behavior.
* [x] Document combining filters with pagination.
* [x] Document ownership behavior for filtered expense listing.
* [x] Run migration-related validation if the persistence model changes.
* [x] Run the complete test suite.
* [x] Run the TypeScript check.

Migration validation note: this feature did not change the Prisma schema, so no migration validation was required.

## Completion

* [x] Mark completed tasks.
* [x] Move this feature spec to `completed` after implementation, documentation, task updates, and verification are complete.
