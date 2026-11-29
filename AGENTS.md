# Repository Guidelines

## Project Structure & Module Organization

This is a small CommonJS Node.js and Express application. `server.js` starts the app and mounts the routers in `routes/`. Business logic is in `lib/` (orders, inventory, pricing, tax, coupons, ledger, invoices, dates, and reports). The browser interface and its assets are in `public/`; tests live in `test/` and use in-memory data. `config.js` holds shop and application settings; `data/db.json` is the local data store. Architecture overview: `docs/architecture.svg`.

## Build, Test, and Development Commands

- `npm install` installs dependencies from `package.json` and `package-lock.json`.
- `npm start` runs `node server.js` on port 3000 by default; set `PORT` to override it.
- `node --test` runs the tests in `test/` with Node's built-in test runner.
- `npm test` is currently a placeholder that exits with an error; no test framework or build script is configured.

Do not start the server against important data while developing: requests can write directly to `data/db.json`.

## Coding Style & Naming Conventions

Use the existing style: JavaScript with CommonJS `require`/`module.exports`, two-space indentation, semicolons, and single-quoted strings. Use lower camel case for variables and functions, and descriptive lower-case filenames such as `lib/inventory.js`. Keep route handlers thin and put reusable business logic in `lib/`. No formatter or linter is configured; match nearby code.

## Testing Guidelines

Use Node's built-in `node:test` module. Run tests with `node --test`; do not add a test framework or change `package.json` for testing. Keep test data in memory and never let tests touch `data/db.json`.

## Rules

1. Write characterization tests before changing behaviour.
2. Change only the module the ticket is about.
3. Tests never touch data/db.json; use in-memory data only.
4. Add no dependencies.

## Commit & Pull Request Guidelines

Recent commits use short, lower-case, descriptive summaries (for example, `customer khata credit ledger and order cancellation`). Follow that style and describe the behavior changed. No pull request template or formal policy is present; include a concise purpose, relevant manual checks, and screenshots for visible UI changes. Call out changes to data formats or configuration.

## Security & Data Handling

Do not commit credentials or real customer data. `config.js` contains hard-coded settings, including an admin key; keep secrets out of source and never reuse sample values in production. Back up `data/db.json` before any operation that could modify it, and avoid committing personal or live transactional data.
