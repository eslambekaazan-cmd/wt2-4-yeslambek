# WT2 Assignment 1: Deposit Calculator

**Variant 4: Personal Finance Tracker**

Author: Ayazhan Yeslambek  
Student ID: 253610

A Node.js web application for calculating bank deposits with monthly
top-ups. It validates user input, calculates interest, saves results
in `data/history.json`, and displays calculation history.

The project uses Node.js without external frameworks or runtime dependencies.

## Install and Run

Requires Node.js 22 or newer.

    git clone https://github.com/eslambekaazan-cmd/wt2-4-yeslambek.git
    cd wt2-4-yeslambek
    npm install
    npm start

For development mode:

    npm run dev

To run unit tests:

    npm test

Open http://localhost:3000 in your browser.

## Environment Variables

| Name | Default | Description |
|------|---------|-------------|
| PORT | 3000 | HTTP server port |

## Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | / | Deposit calculator form |
| GET | /style.css | CSS styles |
| POST | /calculate | Calculates the deposit and returns an HTML result page |
| GET | /api/calculate | Calculates the deposit and returns a JSON result |
| GET | /api/history?limit= | Returns recent calculations, newest first |
| DELETE | /api/history | Clears calculation history |
| GET | /about | Displays student information and project details |

## HTTP Status Codes

| Status | Description |
|--------|-------------|
| 200 | Successful request |
| 204 | History cleared successfully |
| 400 | Invalid input or validation error |
| 404 | Unknown path |
| 405 | Method not allowed |
| 413 | Request body exceeds 10 KB |
| 500 | Internal server error |

A 405 response includes the Allow header with supported HTTP methods.

## Calculator Rules

The calculator accepts five input parameters:

- Initial amount
- Monthly top-up
- Annual interest rate
- Number of months
- Capitalization type

The monthly interest rate is calculated as:

    monthlyRate = annualRate / 12 / 100

With monthly capitalization, interest is calculated from the current
balance and added to the deposit every month.

Without capitalization, interest is calculated only from the contributed
money and accumulated separately.

Monthly top-ups are added at the end of each month.

The result includes:

- Final balance
- Total contributed amount
- Interest earned
- Monthly calculation schedule

## Input Validation

| Field | Allowed values |
|-------|----------------|
| Initial amount | 0 to 1,000,000,000 KZT |
| Monthly top-up | 0 to 1,000,000,000 KZT |
| Annual interest rate | 0 to 100% |
| Months | 1 to 600, whole numbers only |
| Capitalization | monthly or none |
| History limit | 1 to 100, default 20 |

The same input limits are used in the HTML form and server validation.

## Screenshots

- Deposit calculator form
- Calculation result page
- Validation error page (400)
- Postman API calculation

## Decisions

### Calculator

I separated the calculation logic from the server code.
The calculator is a pure function, which makes it easier to test
and reuse.

### Input Validation

I added server-side validation because users can send requests
directly through curl or Postman, not only through the HTML form.

The server checks every field and returns all validation errors
at the same time.

Empty strings are checked before converting them to numbers,
because JavaScript converts an empty string to zero.

### Input Limits

I selected limits for the input fields to prevent invalid
or extremely large values.

The annual interest rate is limited to 0–100%, and the deposit
duration is limited to 1–600 months.

### Data Storage

I use a JSON file to store calculation history.

All file operations are asynchronous and use fs/promises.

I use a promise queue to make sure that two requests cannot
overwrite each other's data.

Each calculation receives a unique ID using randomUUID().

### Routing

I use a Map to store HTTP methods, paths, and their handlers.

This makes the server code easier to organize and allows
404 and 405 errors to be handled in one place.

### Request Body Limit

I limited the request body size to 10 KB to prevent the server
from accepting unnecessarily large requests.

## Screenshots

### Deposit Calculator Form
![Form](screenshots/form.png)

### Calculation Result
![Result](screenshots/result.png)

### Validation Error
![400 page](screenshots/error400.png)

### Postman API Request
![Postman](screenshots/postman.png)
