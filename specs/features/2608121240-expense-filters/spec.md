# Expense Filters Spec

Status: completed

## Goal

Allow authenticated users to filter their own expenses through the existing
expense listing endpoint.

This feature implements the expense filtering behavior defined in
`/specs/product-spec.md` and the expense filtering API, validation, pagination,
authorization, response mapping, and testing rules defined in
`/specs/technical-spec.md`.

## Behavior

### Filter Expenses

* An authenticated user can filter their own expenses.
* Filtering is handled through query parameters on `GET /api/v1/expenses`.
* The response remains a paginated collection of individual expense records.
* Filters can be combined.
* Omitted filters are ignored.
* Filtering must never return expenses owned by another user.
* Filtered results are ordered by expense date in descending order by default.
* Filtered results use the existing expense list pagination behavior.

### Date Filters

* `startDate` filters expenses whose expense date is greater than or equal to the provided date.
* `endDate` filters expenses whose expense date is less than or equal to the provided date.
* `startDate` and `endDate` can be used independently or together.
* Date filter values must use the date-only `YYYY-MM-DD` format.
* Invalid date filter values return a validation error.
* If both dates are provided, `startDate` must be less than or equal to `endDate`.

### Category Filter

* `categoryId` filters expenses assigned to the provided category.
* `categoryId` must be a valid resource identifier according to the project's existing ID format.
* Filtering by a category that does not belong to the authenticated user returns an empty expense list.
* Filtering by a missing category returns an empty expense list.

### Amount Filters

* `minAmount` filters expenses whose amount is greater than or equal to the provided amount.
* `maxAmount` filters expenses whose amount is less than or equal to the provided amount.
* `minAmount` and `maxAmount` can be used independently or together.
* Amount filter values must be positive decimal values with at most two decimal places.
* Invalid amount filter values return a validation error.
* If both amounts are provided, `minAmount` must be less than or equal to `maxAmount`.

## Endpoint

All endpoints are prefixed with `/api/v1`.

### `GET /api/v1/expenses`

Authentication: required.

Supported query parameters:

```text
page
limit
startDate
endDate
categoryId
minAmount
maxAmount
```

Successful response: `200 OK`

```json
{
  "data": [
    {
      "id": "expense-id",
      "title": "Lunch",
      "amount": "12.50",
      "date": "2026-08-10",
      "description": "Team lunch",
      "category": {
        "id": "category-id",
        "name": "Food"
      },
      "createdAt": "2026-08-10T10:00:00.000Z",
      "updatedAt": "2026-08-10T10:00:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "totalItems": 1,
    "totalPages": 1
  }
}
```

Expected errors:

* `400 Bad Request` when query parameters are invalid.
* `401 Unauthorized` when authentication is missing, malformed, invalid, or expired.

## Validation Rules

* `page` and `limit` keep the existing expense listing validation behavior.
* `startDate` and `endDate`, when provided, must be valid date-only values in `YYYY-MM-DD` format.
* `categoryId`, when provided, must be a valid resource identifier according to the project's existing ID format.
* `minAmount` and `maxAmount`, when provided, must be positive decimal values with at most two decimal places.
* `startDate` must not be after `endDate`.
* `minAmount` must not be greater than `maxAmount`.
* Unknown query parameters must be rejected, matching the existing strict request validation pattern.

## Security Requirements

* Expense filtering requires valid bearer-token authentication.
* All filtered expense repository operations must be scoped by authenticated `userId`.
* Controllers and services must use `userId` from the authenticated request context, never from request body, route params, or query params.
* API responses must not expose internal database fields beyond the expense response contract.

## Out of Scope

* Monthly spending summary.
* Report endpoints.
* Aggregate values such as sums, counts, averages, or grouped totals.
* Sorting options beyond the existing default expense date descending order.
* Filtering by title, description, creation date, or update date.
* Category search.
* Data export.
* OpenAPI/Swagger documentation.

## Resolved Decisions

* Expense filters are implemented on `GET /api/v1/expenses` because the response remains a collection of expense records.
* Report endpoints are separate because they return calculated or aggregated data derived from expenses.
* Filtered expense listing reuses the existing paginated response shape.
* Category filters for missing or not-owned categories return an empty list instead of not found, because the user is filtering a collection and ownership must not leak resource existence.
* Unknown query parameters are rejected.
* Date range bounds are inclusive.
* Amount range bounds are inclusive.

## Acceptance Criteria

* A valid authenticated request can filter expenses by `startDate`.
* A valid authenticated request can filter expenses by `endDate`.
* A valid authenticated request can filter expenses by combined date range.
* A valid authenticated request can filter expenses by `categoryId`.
* A valid authenticated request can filter expenses by `minAmount`.
* A valid authenticated request can filter expenses by `maxAmount`.
* A valid authenticated request can combine date, category, amount, and pagination query parameters.
* Filtered results include only expenses owned by the authenticated user.
* Filtered results remain ordered by expense date descending.
* Filtered results return the existing expense DTO shape.
* Filtered results return the existing pagination shape.
* Invalid filter values return validation errors.
* Filtering by a missing or not-owned category returns an empty paginated list.
