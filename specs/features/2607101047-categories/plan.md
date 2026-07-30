# Categories Plan

## Implementation Plan

1. Move this feature spec to `approved` after review.
2. When implementation begins, move this feature spec to `in-progress`.
3. Add the `Category` persistence model with `userId`, `name`, timestamps, the `User` relation, and `unique(userId, name)`.
4. Create and apply the category database migration.
5. Add or update test helpers for creating authenticated users and categories.
6. Implement category response mapping so API responses do not expose Prisma models directly.
7. Implement the category repository with ownership-scoped methods.
8. Implement the category service for create, list, update, and delete behavior.
9. Normalize category names before persistence and comparison.
10. Enforce duplicate-name conflicts per authenticated user using the normalized name.
11. Enforce not found responses for missing or not-owned categories.
12. Enforce rejection when deleting a category used by existing expenses.
13. Define Zod validation schemas for category request bodies and route params.
14. Implement the category controller and routes.
15. Mount category routes under `/api/v1/categories`.
16. Protect all category routes with the authentication middleware.
17. Add category integration tests for lifecycle, validation, normalization, duplicate names, authentication, and ownership.
18. Update README endpoint documentation for categories.
19. Run database migration validation, tests, and TypeScript validation.
20. Mark completed tasks in `tasks.md`.
21. Move this feature spec to `completed` only after implementation, documentation, task updates, and verification are complete.

## Verification Strategy

Verify the feature with endpoint-level integration tests using Vitest, Supertest, and the test database.

Coverage must include:

* successful category creation;
* category creation validation failures;
* category name normalization before persistence and response mapping;
* category duplicate-name conflict for the same user;
* category duplicate-name conflict for case-only variants of the same normalized name;
* category name reuse by a different user;
* category listing scoped to the authenticated user;
* category listing ordered alphabetically by normalized name from A to Z;
* successful category update;
* category update validation failures;
* category update name normalization;
* category update duplicate-name conflict for the same user;
* category update duplicate-name conflict for case-only variants of the same normalized name;
* category update of another user's category returning not found;
* successful category deletion;
* category deletion of another user's category returning not found;
* category deletion rejected when the category is used by expenses;
* protected category route access without valid authentication.

Regression checks:

* Run the full test suite.
* Run TypeScript validation.
* Run migration-related validation available in the project.

## Documentation Plan

When this feature is implemented, update README documentation for:

* `POST /api/v1/categories`;
* `GET /api/v1/categories`;
* `PATCH /api/v1/categories/:id`;
* `DELETE /api/v1/categories/:id`;
* required bearer-token authentication for category endpoints;
* duplicate-name, ownership, and used-category deletion behavior.
