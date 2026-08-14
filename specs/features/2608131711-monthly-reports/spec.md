# Monthly Reports Spec

Status: completed

## Goal

Allow authenticated users to request a monthly spending summary derived from
their own expenses.

This feature implements the monthly summary behavior defined in
`/specs/product-spec.md` and the report endpoint, validation, authorization,
aggregation, response mapping, and testing rules defined in
`/specs/technical-spec.md`.

## Behavior

### Monthly Summary

* An authenticated user can request a spending summary for a selected month.
* Monthly summary is exposed as a report endpoint, not as an expense listing.
* The user selects the reporting period with `year` and `month` query parameters.
* The backend defines the metrics returned by the monthly summary.
* The response contains aggregate data derived from matching expenses, not individual expense records.
* Only expenses owned by the authenticated user are included.
* Only expenses whose expense date belongs to the selected month are included.
* Categories with no expenses in the selected month are not returned in the grouped category list.
* If there are no expenses in the selected month, totals are zero and the grouped category list is empty.

## Aggregations

The monthly summary must include:

* selected `year`;
* selected `month`;
* `totalAmount`;
* `expenseCount`;
* `byCategory`.

### Total Amount

* `totalAmount` is the sum of matching expense amounts.
* `totalAmount` is returned as a decimal string with two decimal places.
* If there are no matching expenses, `totalAmount` is `"0.00"`.

### Expense Count

* `expenseCount` is the number of matching expenses.
* If there are no matching expenses, `expenseCount` is `0`.

### Category Groups

* `byCategory` groups matching expenses by category.
* Each category group includes `categoryId`, `categoryName`, `totalAmount`, and `expenseCount`.
* Group `totalAmount` values are returned as decimal strings with two decimal places.
* Category groups are ordered by `totalAmount` descending.
* When category totals are equal, category groups are ordered by `categoryName` ascending.

## Endpoint

All endpoints are prefixed with `/api/v1`.

### `GET /api/v1/reports/monthly-summary`

Authentication: required.

Supported query parameters:

```text
year
month
```

Example request:

```http
GET /api/v1/reports/monthly-summary?year=2026&month=8
Authorization: Bearer jwt-token
```

Successful response: `200 OK`

```json
{
  "data": {
    "year": 2026,
    "month": 8,
    "totalAmount": "452.30",
    "expenseCount": 18,
    "byCategory": [
      {
        "categoryId": "category-id",
        "categoryName": "Food",
        "totalAmount": "180.20",
        "expenseCount": 7
      }
    ]
  }
}
```

Empty month response: `200 OK`

```json
{
  "data": {
    "year": 2026,
    "month": 8,
    "totalAmount": "0.00",
    "expenseCount": 0,
    "byCategory": []
  }
}
```

Expected errors:

* `400 Bad Request` when query parameters are invalid.
* `401 Unauthorized` when authentication is missing, malformed, invalid, or expired.

## Validation Rules

* `year` is required.
* `year` must be an integer.
* `year` must be greater than or equal to `1970`.
* `year` must be less than or equal to `9999`.
* `month` is required.
* `month` must be an integer from `1` through `12`.
* Unknown query parameters must be rejected, matching the existing strict request validation pattern.

## Security Requirements

* Monthly summary requires valid bearer-token authentication.
* All report repository operations must be scoped by authenticated `userId`.
* Controllers and services must use `userId` from the authenticated request context, never from request body, route params, or query params.
* Users must never receive aggregate data derived from another user's expenses.
* API responses must not expose internal database fields beyond the monthly summary response contract.

## Out of Scope

* Returning individual expense records.
* Expense filters on report endpoints beyond the selected year and month.
* Weekly, yearly, custom-range, or category-specific reports.
* Averages, medians, trends, budgets, income, or advanced analytics.
* Including categories with no expenses in the selected month.
* Data export.
* OpenAPI/Swagger documentation.

## Resolved Decisions

* Monthly summary is implemented on `GET /api/v1/reports/monthly-summary`.
* `year` and `month` select the reporting period; they do not let the user choose which metrics are calculated.
* The response returns aggregate report data, not expense DTOs.
* Amounts are returned as decimal strings with two decimal places.
* The selected month is inclusive from the first day of the month through the last day of the month.
* Empty months return `totalAmount: "0.00"`, `expenseCount: 0`, and `byCategory: []`.
* Category groups are ordered by total amount descending, then category name ascending.
* Unknown query parameters are rejected.

## Acceptance Criteria

* A valid authenticated request returns a monthly summary for the selected year and month.
* The summary includes only expenses owned by the authenticated user.
* The summary includes only expenses whose date belongs to the selected month.
* The summary excludes expenses before and after the selected month.
* The summary returns `totalAmount` as the sum of matching expenses.
* The summary returns `expenseCount` as the count of matching expenses.
* The summary returns spending grouped by category.
* Category groups include category ID, category name, total amount, and expense count.
* Category groups are ordered by total amount descending, then category name ascending.
* Amount values are returned as decimal strings with two decimal places.
* An empty month returns zero totals and an empty category group list.
* Invalid query parameters return validation errors.
* Requests without valid authentication are rejected.
