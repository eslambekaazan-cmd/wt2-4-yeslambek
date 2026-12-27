
# Personal Finance Tracker — Assignment 3

## Student Information

- Student: Ayazhan Yeslambek
- Student ID: 253610
- Variant: 4 — Personal Finance Tracker
- Assignment: A3 — PostgreSQL and API Integration

## Project Description

Personal Finance Tracker is a web application for managing
income, expenses, accounts, financial transactions and
deposit savings.

Assignment 3 extends the A2 application with PostgreSQL,
relational database design, REST API CRUD operations,
atomic transactions, SQL reports and external currency
exchange API integration.

## Technologies

- Node.js
- Express 5
- PostgreSQL
- node-postgres (pg)
- dotenv
- EJS
- HTML and CSS
- ExchangeRate-API
- Postman

## Installation and Setup

Requirements:

- Node.js 22 or newer
- PostgreSQL
- npm
- Git

Clone the repository:

```bash
git clone https://github.com/eslambekaazan-cmd/wt2-4-yeslambek.git
cd wt2-4-yeslambek
npm install
```

Create a PostgreSQL database:

```bash
createdb finance_tracker
```

Create the environment configuration:

```bash
cp .env.example .env
```

Configure the `.env` file:

```env
PORT=3000
DATABASE_URL=postgresql://username:password@localhost:5432/finance_tracker
EXCHANGE_API_BASE_URL=https://open.er-api.com/v6/latest
EXCHANGE_API_TIMEOUT_MS=5000
EXCHANGE_API_CACHE_TTL_MS=600000
```

Replace the database username, password and port with
your local PostgreSQL configuration.

The development environment used PostgreSQL 17 on
port 5433 because port 5432 was occupied.

Initialize the database and seed data:

```bash
npm run db:setup
```

Start the application:

```bash
npm start
```

Open http://localhost:3000.

Development mode:

```bash
npm run dev
```

The `.env` file is excluded from Git.
The `.env.example` file contains example values only.

## Features

- Transaction CRUD through HTML forms and REST API
- PostgreSQL relational data storage
- Accounts and categories
- SQL search, filtering, sorting and pagination
- Transaction details with JOIN queries
- Nested account transaction endpoints
- Atomic transaction and account balance updates
- SQL reports grouped by category
- Currency conversion to KZT
- Conversion to the account currency
- External API caching and timeout handling
- Deposit calculator
- Server-side validation
- Centralized error handling
- Request logging
- EJS output escaping

## Architecture

The project preserves the MVC architecture from A2
and adds PostgreSQL repositories and an external API client.

- Routes define application endpoints.
- Controllers handle HTTP requests and responses.
- Services implement business logic.
- Repositories execute PostgreSQL queries.
- Middlewares handle validation, logging and errors.
- Views render HTML pages using EJS.
- The database layer manages the PostgreSQL connection pool.
- The external API client handles fetch requests,
  caching, timeouts and upstream errors.

The original JSON storage was replaced with PostgreSQL.
Controllers and services were adapted to asynchronous
database operations while preserving the HTML interface.

### Why node-postgres (pg)?

The project uses pg instead of an ORM because it provides
direct control over SQL queries, JOIN operations,
parameterized queries, aggregate functions and database
transactions.

This makes SQL behavior explicit and easier to demonstrate
during the assignment defense.

A single shared connection pool is configured in db/pool.js.

The server closes the pool during graceful shutdown
on SIGINT and SIGTERM.

## Database Design (ERD)

```mermaid
erDiagram
    ACCOUNTS ||--o{ TRANSACTIONS : contains
    CATEGORIES ||--o{ TRANSACTIONS : classifies

    ACCOUNTS {
        UUID id PK
        VARCHAR name UK
        NUMERIC balance
        VARCHAR currency
        TIMESTAMPTZ created_at
    }

    CATEGORIES {
        UUID id PK
        VARCHAR name UK
        VARCHAR type
        TIMESTAMPTZ created_at
    }

    TRANSACTIONS {
        UUID id PK
        UUID account_id FK
        UUID category_id FK
        NUMERIC amount
        NUMERIC amount_kzt
        NUMERIC amount_account
        VARCHAR type
        DATE date
        VARCHAR currency
        VARCHAR note
        TIMESTAMPTZ created_at
        TIMESTAMPTZ updated_at
    }
```

### Relationships

- Accounts to Transactions: one-to-many (1:N).
- Categories to Transactions: one-to-many (1:N).
- Accounts to Categories: many-to-many (M:N)
  through the transactions table.

Every transaction belongs to exactly one account
and one category.

The transactions table acts as an associative entity
between accounts and categories and stores additional
financial information.

### Foreign Keys and ON DELETE

Both account and category foreign keys use ON DELETE RESTRICT.

This prevents deletion of accounts or categories that are
referenced by existing financial transactions.

A composite foreign key on category_id and type ensures
that the category matches the transaction type.

Deleting a referenced account returns HTTP 409 Conflict.

### Database Constraints

- UUID primary keys generated using gen_random_uuid().
- Unique account names.
- Unique category names.
- Transaction amount must be greater than zero.
- Converted KZT amount must be non-negative.
- Converted account amount must be non-negative.
- Transaction type must be income or expense.
- Transaction date cannot be in the future.
- Currency codes must contain three uppercase letters.
- Transaction notes are limited to 200 characters.
- Creation timestamps use TIMESTAMPTZ NOT NULL DEFAULT now().

### Indexes

The database includes indexes for:

- transactions.account_id
- transactions.category_id
- transactions.date
- transactions.note using a GIN trigram index

Foreign key indexes improve relationship lookups.
The date index supports date filtering.
The trigram index supports case-insensitive note searches.

Primary key and unique constraints also create indexes.

### Seed Data

The database setup creates:

- 5 accounts
- 8 categories
- 10 transactions

Seed data includes Ayazhan Yeslambek and student ID 253610.

The seed account balances represent an existing financial
snapshot and already include the seeded transactions.

Transaction amounts are stored as:

- amount: original transaction amount
- amount_kzt: equivalent amount in KZT
- amount_account: equivalent amount in the account currency

Stored converted amounts preserve the historical conversion
used when a transaction was created or updated.

## HTML Routes

| Method | Path | Description |
|---|---|---|
| GET | / | Home page |
| GET | /transactions | Transaction list |
| GET | /transactions/new | Create form |
| POST | /transactions | Create transaction |
| GET | /transactions/:id | Transaction details |
| GET | /transactions/:id/edit | Edit form |
| POST | /transactions/:id | Update transaction |
| POST | /transactions/:id/delete | Delete transaction |
| GET | /calculator | Deposit calculator |
| GET | /about | About page |

All HTML pages use the shared student footer.

## REST API

| Method | Endpoint | Success Status | Description |
|---|---|---|---|
| GET | /api/transactions | 200 | Paginated transactions |
| GET | /api/transactions/:id | 200 | Transaction details with JOIN |
| POST | /api/transactions | 201 | Create transaction |
| PUT | /api/transactions/:id | 200 | Update transaction |
| DELETE | /api/transactions/:id | 204 | Delete transaction |
| GET | /api/accounts | 200 | List accounts |
| GET | /api/accounts/:id | 200 | Account details |
| POST | /api/accounts | 201 | Create account |
| DELETE | /api/accounts/:id | 204 | Delete account |
| GET | /api/accounts/:id/transactions | 200 | Account transactions |
| POST | /api/accounts/:id/transactions | 201 | Create account transaction |
| GET | /api/categories | 200 | List categories |
| GET | /api/categories/:id | 200 | Category details |
| GET | /api/reports/by-category | 200 | Category report |
| GET | /api/external/exchange-rate | 200 | Currency conversion |
| GET | /api/exchange-rate | 200 | Compatibility alias |
| GET | /api/calculate | 200 | Deposit calculator |

POST endpoints return a Location header.
DELETE endpoints return an empty response body on success.

Transactions are children of accounts, so nested endpoints
are implemented under /api/accounts/:id/transactions.

The transaction detail endpoint uses a single SQL query
with JOIN operations to retrieve account and category names.

## Search, Filtering, Sorting and Pagination

Supported query parameters:

| Parameter | Description |
|---|---|
| q | Case-insensitive text search |
| type | income or expense |
| category | Category name |
| sort | date, amount or createdAt |
| order | asc or desc |
| page | Positive page number |
| limit | Page size from 1 to 50 |

Example:

```bash
curl "http://localhost:3000/api/transactions?type=expense&sort=amount&order=asc&page=1&limit=5"
```

The response contains data and pagination metadata:

```json
{
  "data": [],
  "meta": {
    "page": 1,
    "limit": 5,
    "total": 0,
    "totalPages": 0
  }
}
```

The example represents an empty result set.

The default page is 1 and the default limit is 10.

Invalid query parameters return HTTP 400.

Search, filtering and pagination are performed in SQL,
not by filtering an in-memory JavaScript array.

## Business Rules

Income categories:

- salary
- freelance
- gift

Expense categories:

- food
- transport
- rent
- health
- entertainment

Transaction validation includes:

- Positive amount with up to two decimal places.
- Valid income or expense type.
- Category matching the transaction type.
- Valid date that is not in the future.
- Three-letter currency code.
- Maximum note length of 200 characters.

Invalid input returns HTTP 400.

The database also enforces important business rules
through CHECK constraints and foreign keys.

## Atomic Database Transactions

Creating, updating and deleting a financial transaction
also updates the associated account balance.

These operations are performed atomically using:

```sql
BEGIN;
-- Modify the transaction.
-- Update the associated account balance.
COMMIT;
```

If any statement fails:

```sql
ROLLBACK;
```

The same PostgreSQL client is used throughout each
database transaction.

Account rows are locked when required to protect balance
updates from concurrent modifications.

### Balance Rules

- Creating income increases the account balance.
- Creating an expense decreases the account balance.
- Updating reverses the old effect and applies the new effect.
- Deleting reverses the original transaction effect.

The stored amount_account value is used to reverse
historical transactions without recalculating their exchange rate.

### Rollback Demonstration

A temporary account was created with the maximum balance
supported by NUMERIC(18,2).

An income transaction of 1 KZT was then submitted.

The transaction INSERT succeeded, but the account balance
UPDATE caused PostgreSQL numeric overflow (22003).

The API returned HTTP 400.

Verification showed:

- No new transaction remained in the database.
- The account balance was unchanged.
- The original transaction count remained 10.

The temporary test account was deleted after verification.

This demonstrates atomicity: either both operations
succeed or neither operation is persisted.

## SQL Reports

Endpoint:

```text
GET /api/reports/by-category
```

Optional date range:

```text
GET /api/reports/by-category?from=2026-12-01&to=2026-12-27
```

The report uses JOIN, GROUP BY, COUNT, SUM and AVG.

### SQL Query

```sql
SELECT
    c.id AS "categoryId",
    c.name AS category,
    c.type,
    COUNT(t.id)::int AS "transactionCount",
    SUM(t.amount_kzt)::float8 AS "totalKzt",
    ROUND(AVG(t.amount_kzt), 2)::float8 AS "averageKzt"
FROM transactions t
JOIN categories c ON c.id = t.category_id
GROUP BY c.id, c.name, c.type
ORDER BY
    c.type ASC,
    SUM(t.amount_kzt) DESC,
    c.name ASC;
```

When date filters are provided, the repository adds
parameterized WHERE conditions before GROUP BY.

For example, when both dates are provided:

```sql
WHERE t.date >= $1::date
  AND t.date <= $2::date
```

Reports return transaction counts, total amounts and
average amounts in KZT for each matching category.

Invalid dates and reversed date ranges return HTTP 400.

## External API Integration

Provider: ExchangeRate-API (Open Access).

Provider documentation:

https://www.exchangerate-api.com/docs/free

Provider endpoint:

```text
https://open.er-api.com/v6/latest/USD
```

Application endpoint:

```text
GET /api/external/exchange-rate?amount=100&currency=USD
```

The integration is implemented in:

- services/exchange-rate.client.js
- services/exchange-rate.service.js
- controllers/exchange-rate.controller.js

The external API is called only from the server.
The open-access endpoint does not require an API key.

### Response Fields

| Field | Description |
|---|---|
| amount | Original amount |
| currency | Source currency |
| targetCurrency | KZT |
| rate | Exchange rate |
| amountKzt | Computed converted amount |
| updatedAt | Provider update timestamp |
| cached | Whether cached rates were used |

Example response:

```json
{
  "amount": 100,
  "currency": "USD",
  "targetCurrency": "KZT",
  "rate": 459.514398,
  "amountKzt": 45951.44,
  "updatedAt": "Sun, 27 Dec 2026 00:02:31 +0000",
  "cached": false
}
```

Exchange rates are dynamic. The example is from a
successful development test.

### External Data Enrichment

When a foreign-currency transaction is created or updated,
the service retrieves exchange rates and calculates
the equivalent amount in KZT.

The converted amount is saved in PostgreSQL.

The account balance is updated using the equivalent amount
in the account's own currency.

### Caching

Exchange rates are cached in memory by source currency
for at least 10 minutes.

Repeated requests reuse cached rates instead of making
another external network request.

Observed development request times:

- Initial USD request: 375.7 ms
- Cached USD request: 0.8 ms
- Another cached USD request: 0.5 ms

Cache contents are cleared when the server restarts.

### Timeout and Error Handling

The external client uses global fetch and AbortSignal.timeout()
with a default timeout of 5000 milliseconds.

- Invalid input: HTTP 400
- Unsupported currency: HTTP 404
- Provider failure or invalid response: HTTP 502
- Provider timeout: HTTP 504

The provider base URL, timeout and cache duration
are configured through environment variables.

## Security and Error Handling

SQL values are passed through parameterized queries.

Dynamic sorting columns are selected from a whitelist.

This prevents user-provided values from being directly
inserted into SQL statements.

EJS escaping protects rendered transaction notes against XSS.

UUID validation rejects malformed API identifiers.

The centralized error handler returns structured JSON:

```json
{
  "error": "ValidationError",
  "message": "Invalid input",
  "details": null
}
```

### HTTP Status Codes

| Status | Meaning |
|---|---|
| 200 | Successful request |
| 201 | Resource created |
| 204 | Resource deleted |
| 400 | Invalid input or constraint violation |
| 404 | Resource not found |
| 409 | Duplicate or referenced resource conflict |
| 500 | Internal server error |
| 502 | External provider failure |
| 504 | External provider timeout |

### PostgreSQL Error Mapping

| PostgreSQL Code | HTTP Status |
|---|---|
| 23505 — unique violation | 409 |
| 23503 — foreign key violation | 400 or 409 |
| 23514 — check violation | 400 |
| 23502 — not-null violation | 400 |
| 22P02 — invalid representation | 400 |
| 22003 — numeric overflow | 400 |
| 22001 — string too long | 400 |

Database errors are converted into client-friendly messages.
Raw database error messages are not exposed to API clients.

## Testing

Run automated Node.js tests:

```bash
npm test
```

The project includes calculator tests, validation tests
and a PostgreSQL connection test.

### Postman

The postman directory contains:

- PersonalFinanceTracker-A3.postman_collection.json
- PersonalFinanceTracker-A3.postman_environment.json

Import both files into Postman.

Select the Personal Finance Tracker - A3 Local environment.

The baseUrl variable is:

```text
http://localhost:3000
```

Start the application and run the main collection requests.

The collection checks HTTP status codes, response shapes,
CRUD operations, pagination, filtering, nested endpoints,
reports, external API integration and negative cases.

Created resource IDs are saved in collection variables
and reused in subsequent requests.

### Testing External API Failures

A mock provider is included in tests/mock-exchange-api.js.

Start the mock provider in a separate terminal:

```bash
node tests/mock-exchange-api.js
```

Stop the normal application server and restart it with:

```bash
EXCHANGE_API_BASE_URL=http://127.0.0.1:3001/latest npm start
```

Test provider failure:

```bash
curl -i "http://localhost:3000/api/external/exchange-rate?amount=100&currency=USD"
```

Expected status: HTTP 502.

Test provider timeout:

```bash
curl -i "http://localhost:3000/api/external/exchange-rate?amount=100&currency=EUR"
```

Expected status: HTTP 504.

Run the corresponding Postman failure tests separately
while the mock provider is active.

After testing, stop both servers and restart the application
normally using npm start.

### Negative Test Cases

- Invalid transaction amount.
- Malformed UUID.
- Nonexistent transaction ID.
- Duplicate account name.
- Deletion of a referenced account.
- Invalid pagination limit.
- Invalid report date range.
- Unsupported currency.
- External provider failure.
- External provider timeout.

## Previous Assignment Screenshots

The following screenshots document the original A2 interface.

### Transaction List

![Transaction List](screenshots/a2-list.png)

### Form Validation

![Validation](screenshots/a2-validation.png)

### Transaction Details

![Transaction Details](screenshots/a2-details.png)

### 404 Error

![404 Error](screenshots/a2-404.png)

### XSS Security Test

![XSS Test](screenshots/a2-xss.png)

## AI Usage

AI assistance and student contributions are documented
in AI_USAGE.md.

## Author

Ayazhan Yeslambek

Student ID: 253610

Variant 4 — Personal Finance Tracker
