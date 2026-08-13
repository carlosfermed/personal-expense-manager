# Monthly Reports Tasks

## Spec Review

* [ ] Review the monthly reports feature spec.
* [ ] Confirm resolved decisions about response shape, date boundaries, amount formatting, and category group ordering.
* [ ] Move the feature status to `approved` before implementation.

## Validation

* [ ] Add monthly summary query validation schema.
* [ ] Require `year`.
* [ ] Require `month`.
* [ ] Validate `year` as an integer from `1970` through `9999`.
* [ ] Validate `month` as an integer from `1` through `12`.
* [ ] Reject unknown query parameters.

## Domain and Application Logic

* [ ] Add monthly summary DTO and response mapper.
* [ ] Add report repository method scoped by `userId`.
* [ ] Compute the selected month's inclusive date range.
* [ ] Include expenses on the first day of the selected month.
* [ ] Include expenses on the last day of the selected month.
* [ ] Exclude expenses before the selected month.
* [ ] Exclude expenses after the selected month.
* [ ] Calculate total amount for matching expenses.
* [ ] Calculate expense count for matching expenses.
* [ ] Group matching expenses by category.
* [ ] Calculate total amount per category group.
* [ ] Calculate expense count per category group.
* [ ] Order category groups by total amount descending.
* [ ] Order category groups with equal totals by category name ascending.
* [ ] Format all amount values as decimal strings with two decimal places.
* [ ] Return zero totals and empty category groups when no expenses match.

## HTTP Layer

* [ ] Add report routes.
* [ ] Implement `GET /api/v1/reports/monthly-summary`.
* [ ] Mount report routes under `/api/v1/reports`.
* [ ] Protect report routes with authentication middleware.
* [ ] Keep report controller logic limited to HTTP translation.
* [ ] Map validation and authentication errors to the standard API error format.

## Tests

* [ ] Test successful monthly summary response.
* [ ] Test missing `year`.
* [ ] Test missing `month`.
* [ ] Test invalid `year` values.
* [ ] Test invalid `month` values.
* [ ] Test unknown query parameter rejection.
* [ ] Test monthly summary without valid authentication.
* [ ] Test summary excludes another user's expenses.
* [ ] Test expenses before the selected month are excluded.
* [ ] Test expenses after the selected month are excluded.
* [ ] Test expenses on the first day of the selected month are included.
* [ ] Test expenses on the last day of the selected month are included.
* [ ] Test total amount calculation.
* [ ] Test expense count calculation.
* [ ] Test grouping by category.
* [ ] Test category group amount formatting.
* [ ] Test category group expense counts.
* [ ] Test category group ordering by total amount descending.
* [ ] Test category group tie ordering by category name ascending.
* [ ] Test empty month response.
* [ ] Verify monthly report tests are isolated and order-independent.

## Documentation and Verification

* [ ] Document monthly summary endpoint in README.
* [ ] Document monthly summary authentication requirements.
* [ ] Document `year` and `month` query parameters.
* [ ] Document monthly summary response shape.
* [ ] Document amount formatting and category grouping behavior.
* [ ] Document empty month behavior.
* [ ] Document ownership behavior for reports.
* [ ] Run migration-related validation if the persistence model changes.
* [ ] Run the complete test suite.
* [ ] Run the TypeScript check.

## Completion

* [ ] Mark completed tasks.
* [ ] Move this feature spec to `completed` after implementation, documentation, task updates, and verification are complete.
