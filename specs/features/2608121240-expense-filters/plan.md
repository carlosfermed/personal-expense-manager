# Expense Filters Plan

## Implementation Plan

1. Review this feature spec and resolve any requested changes.
2. Move this feature spec to `approved` only after user approval.
3. When implementation begins, move this feature spec to `in-progress`.
4. Review the existing expense list implementation, schemas, service, repository, mapper, and tests.
5. Extend the expense list query validation schema with `startDate`, `endDate`, `categoryId`, `minAmount`, and `maxAmount`.
6. Preserve the existing pagination validation behavior for `page` and `limit`.
7. Add cross-field validation for date and amount ranges.
8. Add an expense filter input type only if it clarifies the service and repository boundary.
9. Extend the expense service list behavior to pass validated filters to the repository.
10. Extend the expense repository list and count queries to apply ownership-scoped filters.
11. Ensure filtered reads continue to include the category summary required by API responses.
12. Ensure filtered list responses keep the existing expense DTO and pagination shapes.
13. Add integration tests for date, category, amount, combined filters, ownership, pagination, sorting, and validation.
14. Update README endpoint documentation for expense filters.
15. Run the complete test suite.
16. Run TypeScript validation.
17. Mark completed tasks in `tasks.md`.
18. Move this feature spec to `completed` only after implementation, documentation, task updates, and verification are complete.

## Verification Strategy

Verify the feature with endpoint-level integration tests using Vitest,
Supertest, and the test database.

Coverage must include:

* filtering by `startDate`;
* filtering by `endDate`;
* filtering by combined date range;
* filtering by `categoryId`;
* filtering by `minAmount`;
* filtering by `maxAmount`;
* combining date, category, amount, and pagination query parameters;
* filtered results scoped to the authenticated user;
* filtering by another user's category returning an empty list;
* filtering by a missing category returning an empty list;
* filtered results ordered by expense date descending;
* filtered results using the existing expense response DTO;
* filtered results using the existing pagination response shape;
* validation failures for invalid date filters;
* validation failures for invalid category identifiers;
* validation failures for invalid amount filters;
* validation failures when `startDate` is after `endDate`;
* validation failures when `minAmount` is greater than `maxAmount`;
* protected expense filtering without valid authentication.

Regression checks:

* Run the full test suite.
* Run TypeScript validation.
* Run migration-related validation only if the persistence model changes.

## Documentation Plan

When this feature is implemented, update README documentation for:

* `GET /api/v1/expenses` filter query parameters;
* date filter behavior;
* category filter behavior;
* amount filter behavior;
* combining filters with pagination;
* validation errors for invalid filters;
* ownership behavior for filtered expense listing.
