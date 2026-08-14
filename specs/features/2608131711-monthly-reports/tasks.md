# Monthly Reports Tasks

## Spec Review

* [x] Review the monthly reports feature spec.
* [x] Confirm resolved decisions about response shape, date boundaries, amount formatting, and category group ordering.
* [x] Move the feature status to `approved` before implementation.

## Validation

* [x] Add monthly summary query validation schema.
* [x] Require `year`.
* [x] Require `month`.
* [x] Validate `year` as an integer from `1970` through `9999`.
* [x] Validate `month` as an integer from `1` through `12`.
* [x] Reject unknown query parameters.

## Domain and Application Logic

* [x] Add monthly summary DTO and response mapper.
* [x] Add report repository method scoped by `userId`.
* [x] Compute the selected month's inclusive date range.
* [x] Include expenses on the first day of the selected month.
* [x] Include expenses on the last day of the selected month.
* [x] Exclude expenses before the selected month.
* [x] Exclude expenses after the selected month.
* [x] Calculate total amount for matching expenses.
* [x] Calculate expense count for matching expenses.
* [x] Group matching expenses by category.
* [x] Calculate total amount per category group.
* [x] Calculate expense count per category group.
* [x] Order category groups by total amount descending.
* [x] Order category groups with equal totals by category name ascending.
* [x] Format all amount values as decimal strings with two decimal places.
* [x] Return zero totals and empty category groups when no expenses match.

## HTTP Layer

* [x] Add report routes.
* [x] Implement `GET /api/v1/reports/monthly-summary`.
* [x] Mount report routes under `/api/v1/reports`.
* [x] Protect report routes with authentication middleware.
* [x] Keep report controller logic limited to HTTP translation.
* [x] Map validation and authentication errors to the standard API error format.

## Tests

* [x] Test successful monthly summary response.
* [x] Test missing `year`.
* [x] Test missing `month`.
* [x] Test invalid `year` values.
* [x] Test invalid `month` values.
* [x] Test unknown query parameter rejection.
* [x] Test monthly summary without valid authentication.
* [x] Test summary excludes another user's expenses.
* [x] Test expenses before the selected month are excluded.
* [x] Test expenses after the selected month are excluded.
* [x] Test expenses on the first day of the selected month are included.
* [x] Test expenses on the last day of the selected month are included.
* [x] Test total amount calculation.
* [x] Test expense count calculation.
* [x] Test grouping by category.
* [x] Test category group amount formatting.
* [x] Test category group expense counts.
* [x] Test category group ordering by total amount descending.
* [x] Test category group tie ordering by category name ascending.
* [x] Test empty month response.
* [x] Verify monthly report tests are isolated and order-independent.

## Documentation and Verification

* [x] Document monthly summary endpoint in README.
* [x] Document monthly summary authentication requirements.
* [x] Document `year` and `month` query parameters.
* [x] Document monthly summary response shape.
* [x] Document amount formatting and category grouping behavior.
* [x] Document empty month behavior.
* [x] Document ownership behavior for reports.
* [x] Run migration-related validation if the persistence model changes.
* [x] Run the complete test suite.
* [x] Run the TypeScript check.

## Completion

* [x] Mark completed tasks.
* [x] Move this feature spec to `completed` after implementation, documentation, task updates, and verification are complete.
