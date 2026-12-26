# Campus / Enterprise

University administration workspace built with Next.js, React, TypeScript and SQLite.

## Run locally

Use Node.js 24 or newer.

~~~sh
npm install
npm run dev
~~~

Open http://127.0.0.1:3001. The application initializes and seeds data/campus.sqlite on first use. Data persists across restarts.

## Workspace

The overview reads live counts, distributions, recent enrollments and grade-review items from SQLite. Students, lecturers, faculties, departments, courses, enrollments, grades and announcements have searchable directories, filters, sorting, pagination, detail dialogs and create/edit forms.

The shared shell lives in components/app-shell.tsx. Module presentation is defined in lib/presentation.ts and rendered by components/module-page.tsx. Design styles live in app/hexon.css and app/workspace.css. Motion tokens and transitions live in app/motion.css with reusable hooks in lib/motion.ts. Server actions validate and persist changes in app/actions.ts.

## Verification

With the development server running, install the Playwright Chromium browser if needed and run:

~~~sh
npx playwright install chromium
npm run test:visual
npm run test:motion
~~~

The audit captures desktop screenshots in test-results/hexon and checks navigation, dialogs, filtering, sorting and mobile overflow. The motion audit covers navigation, selection, pagination, dialogs, notifications, charts, mobile navigation and reduced motion. Set PREVIEW_URL to audit another local preview.

The mutation audit requires a separate server and database. In PowerShell, set CAMPUS_AUDIT to 1 and CAMPUS_DATABASE_PATH to an absolute path ending in audit-only.sqlite, then run next dev on 127.0.0.1:3002. Run node tests/mutation-audit.mjs in a second terminal. The test checks the isolated-server response header before creating and editing a test faculty.

## Scope

This is a local development preview with fictional seed data. Authentication, role enforcement, deletion, a student portal and PostgreSQL deployment remain unimplemented. Keep the preview local until access controls are in place.
