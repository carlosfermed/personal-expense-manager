# Monthly Reports Plan

## Implementation Plan

1. Review this feature spec and resolve any requested changes.
2. Move this feature spec to `approved` only after user approval.
3. When implementation begins, move this feature spec to `in-progress`.
4. Review the existing expense, category, authentication, validation, error handling, and route mounting patterns.
5. Add a `reports` module following the existing route, controller, schema, service, repository, mapper, and type patterns.
6. Define Zod query validation for `year` and `month`.
7. Add cross-field or transformation logic needed to compute the selected month's inclusive date range.
8. Implement a report repository method scoped by authenticated `userId`.
9. Aggregate matching expenses for total amount and expense count.
10. Aggregate matching expenses by category with category ID, category name, total amount, and expense count.
11. Order category groups by total amount descending, then category name ascending.
12. Implement monthly summary service behavior and response mapping.
13. Implement the reports controller and route.
14. Mount report routes under `/api/v1/reports`.
15. Protect all report routes with the authentication middleware.
16. Add integration tests for successful summaries, empty months, validation, authentication, ownership, date boundaries, amount formatting, and category grouping order.
17. Update README endpoint documentation for monthly summary reports.
18. Run the complete test suite.
19. Run TypeScript validation.
20. Mark completed tasks in `tasks.md`.
21. Move this feature spec to `completed` only after implementation, documentation, task updates, and verification are complete.

## Verification Strategy

Verify the feature with endpoint-level integration tests using Vitest,
Supertest, and the test database.

Coverage must include:

* successful monthly summary response;
* required `year` validation;
* required `month` validation;
* invalid `year` values;
* invalid `month` values;
* unknown query parameter rejection;
* protected monthly summary access without valid authentication;
* summary scoped to the authenticated user;
* expenses before the selected month excluded;
* expenses after the selected month excluded;
* expenses on the first day of the selected month included;
* expenses on the last day of the selected month included;
* total amount calculation;
* expense count calculation;
* grouping by category;
* category group amount formatting;
* category group expense counts;
* category group ordering by total amount descending;
* category group tie ordering by category name ascending;
* empty month response with zero totals and empty groups.

Regression checks:

* Run the full test suite.
* Run TypeScript validation.
* Run migration-related validation only if the persistence model changes.

## Documentation Plan

When this feature is implemented, update README documentation for:

* `GET /api/v1/reports/monthly-summary`;
* required bearer-token authentication;
* `year` and `month` query parameters;
* monthly summary response shape;
* amount formatting;
* grouped category totals;
* empty month behavior;
* ownership behavior for reports.
