# Expense Filters Tasks

## Spec Review

* [ ] Review the expense filters feature spec.
* [ ] Confirm resolved decisions about unknown query parameters, missing categories, and range validation.
* [ ] Move the feature status to `approved` before implementation.

## Validation

* [ ] Add `startDate` query validation.
* [ ] Add `endDate` query validation.
* [ ] Add `categoryId` query validation.
* [ ] Add `minAmount` query validation.
* [ ] Add `maxAmount` query validation.
* [ ] Preserve existing `page` and `limit` validation.
* [ ] Reject `startDate` values after `endDate`.
* [ ] Reject `minAmount` values greater than `maxAmount`.

## Domain and Application Logic

* [ ] Extend expense list input to include filters.
* [ ] Pass validated filters from controller/service to repository.
* [ ] Apply date filters in ownership-scoped repository queries.
* [ ] Apply category filters in ownership-scoped repository queries.
* [ ] Apply amount filters in ownership-scoped repository queries.
* [ ] Apply the same filters to list and count queries.
* [ ] Keep filtered results ordered by expense date descending.
* [ ] Keep filtered results paginated.
* [ ] Keep category summary data in filtered expense responses.
* [ ] Return an empty paginated list for missing or not-owned category filters.

## HTTP Layer

* [ ] Support filter query parameters on `GET /api/v1/expenses`.
* [ ] Keep the existing expense list response shape.
* [ ] Keep the existing expense pagination response shape.
* [ ] Protect filtered expense listing with authentication middleware.
* [ ] Map filter validation errors to the standard API error format.

## Tests

* [ ] Test filtering by `startDate`.
* [ ] Test filtering by `endDate`.
* [ ] Test filtering by combined date range.
* [ ] Test filtering by `categoryId`.
* [ ] Test filtering by `minAmount`.
* [ ] Test filtering by `maxAmount`.
* [ ] Test combining date, category, amount, and pagination query parameters.
* [ ] Test filtered results exclude other users' expenses.
* [ ] Test filtering by another user's category returns an empty list.
* [ ] Test filtering by a missing category returns an empty list.
* [ ] Test filtered results remain ordered by expense date descending.
* [ ] Test filtered results keep the existing expense DTO shape.
* [ ] Test filtered results keep the existing pagination shape.
* [ ] Test invalid date filters.
* [ ] Test invalid category identifier filters.
* [ ] Test invalid amount filters.
* [ ] Test `startDate` after `endDate`.
* [ ] Test `minAmount` greater than `maxAmount`.
* [ ] Test filtered expense listing without valid authentication.
* [ ] Verify expense filter tests are isolated and order-independent.

## Documentation and Verification

* [ ] Document expense filter query parameters in README.
* [ ] Document date, category, and amount filter behavior.
* [ ] Document combining filters with pagination.
* [ ] Document ownership behavior for filtered expense listing.
* [ ] Run migration-related validation if the persistence model changes.
* [ ] Run the complete test suite.
* [ ] Run the TypeScript check.

## Completion

* [ ] Mark completed tasks.
* [ ] Move this feature spec to `completed` after implementation, documentation, task updates, and verification are complete.
