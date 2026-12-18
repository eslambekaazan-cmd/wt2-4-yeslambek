# Personal Finance Tracker

## Student Information

- Student: Ayazhan Yeslambek
- Student ID: 253610
- Variant: 4
- Assignment: A2 - Web Application Architecture with Express

## Project Description

Personal Finance Tracker is a web application for managing income and expenses, tracking financial transactions and calculating deposit savings.

## Technologies

- Node.js
- Express 5
- EJS
- HTML and CSS
- JSON file storage

## How to Run

Install dependencies:

```bash
npm install
```

Start the server:

```bash
npm start
```

Development mode:

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

The default port is 3000. It can be changed using the PORT environment variable.

## Features

- Create, view, update and delete transactions
- Search, filter and sort transactions
- Server-side validation
- JSON file storage
- Deposit calculator
- Read-only JSON API
- Centralized error handling
- Request logging
- XSS protection

## Architecture

The project follows MVC architecture with service and repository layers.

- Routes define application endpoints.
- Controllers handle requests and responses.
- Services implement business logic.
- Models manage data storage.
- Middlewares handle validation, logging and errors.
- Views render HTML pages using EJS.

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

## JSON API

| Method | Path | Description |
|---|---|---|
| GET | /api/transactions | Get transactions |
| GET | /api/transactions/:id | Get transaction by ID |
| GET | /api/calculate | Calculate deposit savings |

## Search, Filter and Sort

- q: case-insensitive text search
- type: filter by income or expense
- sort: date or amount
- order: ascending or descending

Invalid sorting parameters return HTTP 400.

## Business Rule

The transaction category must match the transaction type.

Income categories: salary, freelance, gift.

Expense categories: food, transport, rent, health, entertainment.

Invalid combinations return HTTP 400 and display an error message while preserving the entered form values.

## Middleware

- logger
- validate(schema)
- loadItem
- notFound
- errorHandler

Middleware order:

Parsers and static files → Logger → Routes → Not Found → Error Handler

## Security

EJS escaping protects the application against XSS.

The security test uses `<script>alert(1)</script>` in the transaction note. The application displays the input as plain text without executing JavaScript.

## Testing

```bash
npm test
```

The project contains 13 tests: seven calculator tests and six validation tests.

## Screenshots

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

## Author

Ayazhan Yeslambek, Student ID 253610.