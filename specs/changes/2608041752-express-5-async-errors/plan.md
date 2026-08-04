# Plan

1. Remove `asyncHandler` imports from route modules.
2. Register existing async controllers directly in Express 5 routes.
3. Remove the unused `src/shared/http/async-handler.ts` helper.
4. Add focused test coverage for native Express 5 async error forwarding.
5. Run project verification commands.
6. Mark tasks and spec status after successful verification.
