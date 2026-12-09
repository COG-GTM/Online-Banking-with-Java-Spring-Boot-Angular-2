# AdminPortal parity suite

Runs the same Playwright specs against the legacy Angular 4 AdminPortal (`baseline`, default `http://localhost:4000`)
and the upgraded one (`upgraded`, default `http://localhost:4200`), both talking to the same `UserFront` backend on `:8080`.

1. Start MySQL and `UserFront`, allowing both origins: `--cors.allowed-origins=http://localhost:4200,http://localhost:4000`.
2. Serve the legacy AdminPortal (from the pre-upgrade commit, Node 12) on `:4000` and the current one on `:4200`.
3. On Node 20 or newer (Playwright and `compare.mjs` need it): `npm ci && npx playwright install chromium`
4. `PARITY_DB_PASSWORD=... [PARITY_DB_HOST/PORT/USER/NAME=...] npm test`
5. `npm run compare` writes side-by-side screenshots and pixel diffs to `screenshots/diff/` and `screenshots/report.md`.
   Compare needs both projects from one `npm test` run: every run seeds fresh users and clears `screenshots/`, so
   `test:baseline` / `test:upgraded` are for debugging one side only.

`API_URL` (default `http://localhost:8080`) only moves where global setup seeds data; it must be the same backend both
portals call (the upgraded one reads it from `AdminPortal/src/environments/environment*.ts`).

Global setup signs up throw-away users with random passwords and seeds transactions and appointments through the backend;
it needs database access only to grant the admin role.

Run it against a disposable database: the seeded users, transactions and appointments are left in place (global teardown revokes the admin role grant), and screenshots capture whatever the lists contain.
