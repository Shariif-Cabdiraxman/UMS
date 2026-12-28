# Contributing

## Local setup

Use Node.js 24 or newer with npm. Run `npm ci` and `npm run dev`, then open the local URL printed by Next.js. The application creates a fictional SQLite database on first use.

Keep local database files and environment files out of commits. Use a separate database for mutation testing as described in the [README](README.md).

## Verification

Run `npm run typecheck` and `npm run build`. For browser checks, install Chromium with `npx playwright install chromium`, start the app locally, then run `npm run test:visual` and `npm run test:motion`.

## Pull requests

Keep changes focused, describe the behavior and record the checks performed. Include screenshots for visible interface changes when useful. Read the [security policy](SECURITY.md) before reporting a vulnerability.
