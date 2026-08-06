# Expenses Plan

## Implementation Plan

1. Review this feature spec and resolve any requested changes.
2. Move this feature spec to `approved` only after user approval.
3. When implementation begins, move this feature spec to `in-progress`.
4. Confirm the existing `Expense` Prisma model matches the persistence requirements.
5. Create and apply a database migration only if the existing model needs a documented adjustment.
6. Add or update test helpers for creating authenticated users, categories, and expenses.
7. Implement expense response mapping so API responses do not expose Prisma models directly.
8. Implement the expense repository with ownership-scoped methods.
9. Ensure expense repository reads include the category summary required by API responses.
10. Implement the expense service for create, list, retrieve, update, and delete behavior.
11. Validate that categories used during create and update belong to the authenticated user.
12. Normalize title and description input before persistence.
13. Normalize empty descriptions to `null`.
14. Format response amounts as decimal strings with two decimal places.
15. Format response dates as `YYYY-MM-DD`.
16. Implement pagination for expense listing with the documented defaults and limits.
17. Define Zod validation schemas for expense request bodies, route params, and pagination query params.
18. Implement the expense controller and routes.
19. Mount expense routes under `/api/v1/expenses`.
20. Protect all expense routes with the authentication middleware.
21. Add expense integration tests for lifecycle, validation, pagination, authentication, category ownership, and expense ownership.
22. Update README endpoint documentation for expenses.
23. Run database migration validation when relevant, the complete test suite, and TypeScript validation.
24. Mark completed tasks in `tasks.md`.
25. Move this feature spec to `completed` only after implementation, documentation, task updates, and verification are complete.

## Verification Strategy

Verify the feature with endpoint-level integration tests using Vitest, Supertest, and the test database.

Coverage must include:

* successful expense creation;
* expense creation validation failures;
* expense creation with a missing category returning not found;
* expense creation with another user's category returning not found;
* expense title trimming;
* expense description trimming;
* empty description normalization to `null`;
* response amount formatting;
* response date formatting;
* protected expense route access without valid authentication;
* successful expense listing;
* expense listing scoped to the authenticated user;
* expense listing ordered by expense date descending;
* expense listing default pagination;
* expense listing custom pagination;
* expense listing invalid pagination values;
* successful expense retrieval by ID;
* expense retrieval of another user's expense returning not found;
* expense retrieval of a missing expense returning not found;
* successful expense update;
* expense update validation failures;
* expense update with no supported fields returning validation error;
* expense update to another user's category returning not found;
* expense update of another user's expense returning not found;
* successful expense deletion;
* expense deletion of another user's expense returning not found;
* expense deletion of a missing expense returning not found.

Regression checks:

* Run the full test suite.
* Run TypeScript validation.
* Run migration-related validation if the persistence model or migrations change.

## Documentation Plan

When this feature is implemented, update README documentation for:

* `POST /api/v1/expenses`;
* `GET /api/v1/expenses`;
* `GET /api/v1/expenses/:id`;
* `PATCH /api/v1/expenses/:id`;
* `DELETE /api/v1/expenses/:id`;
* required bearer-token authentication for expense endpoints;
* amount and date formatting rules;
* category ownership behavior;
* expense ownership behavior;
* pagination behavior for expense listing.
