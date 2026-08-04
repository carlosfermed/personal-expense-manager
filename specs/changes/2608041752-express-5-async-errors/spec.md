# Express 5 Async Error Handling

Status: completed

## Problem

The project uses Express 5 but still wraps asynchronous route controllers with a custom `asyncHandler` helper that manually forwards rejected promises to `next`.

Express 5 forwards rejected promises from route handlers and middleware to the error pipeline natively, so the helper is no longer required for current async controllers.

## Relevant Requirements

- `/specs/technical-spec.md` requires Express as the HTTP framework.
- `/specs/technical-spec.md` requires controllers to translate HTTP requests and delegate to services.
- `/specs/technical-spec.md` requires centralized error handling and testable behavior.

## Intended Change

Register async controllers directly in route definitions and remove the custom `asyncHandler` helper.

## Affected Files

- `src/modules/auth/auth.routes.ts`
- `src/modules/categories/category.routes.ts`
- `src/shared/http/async-handler.ts`
- HTTP endpoint tests under `tests/`

## Behavior That Must Remain Unchanged

- Existing API paths and methods remain unchanged.
- Existing success responses remain unchanged.
- Existing validation, authentication, not found, conflict, and internal error response formats remain unchanged.
- Business logic remains in services and outside Express-specific layers.

## Verification

- Run type checking.
- Run the test suite.
- Ensure there is coverage proving an asynchronous controller rejection still reaches the centralized error handler without `asyncHandler`.
