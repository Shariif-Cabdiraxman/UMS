<h1 align="center">UMS · Campus Enterprise</h1>
<p align="center"><strong>A university administration workspace for academic records and operations.</strong></p>

<p align="center">
  <a href="https://nextjs.org/"><img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-000000?logo=next.js&logoColor=white"></a>
  <a href="https://react.dev/"><img alt="React 19" src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=101516"></a>
  <a href="https://www.typescriptlang.org/"><img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white"></a>
  <a href="https://tailwindcss.com/"><img alt="Tailwind CSS v4" src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss&logoColor=white"></a>
  <a href="https://sqlite.org/"><img alt="SQLite" src="https://img.shields.io/badge/SQLite-003B57?logo=sqlite&logoColor=white"></a>
  <img alt="Local development preview" src="https://img.shields.io/badge/Status-Local%20preview-D99A3D">
</p>

<p align="center"><img src="public/images/ums-readme.svg" alt="Illustrated Campus Enterprise dashboard with navigation, metrics, faculty distribution and an action queue" width="100%"></p>

<p align="center">
  <a href="#quick-start">Quick start</a> · <a href="#features">Features</a> · <a href="#architecture">Architecture</a> · <a href="#verification">Verification</a> · <a href="#scope-and-safety">Scope and safety</a>
</p>

---

UMS brings student records, academic structure and enrollment operations into one **Next.js workspace**. The overview reads from a local SQLite database, and the directories support searching, filtering, sorting and editing records.

> [!WARNING]
> This is a local development preview with fictional seed data. Authentication and server-side role enforcement are not implemented. Do not expose it publicly or enter real student information.

## Quick start

### Requirements

- **Node.js 24 or newer**, including the built-in `node:sqlite` module
- **npm**

### Run locally

```bash
git clone https://github.com/Shariif-Cabdiraxman/UMS.git
cd UMS
npm ci
npm run dev
```

Open [http://127.0.0.1:3001](http://127.0.0.1:3001). The app creates and seeds `data/campus.sqlite` on first use. Changes persist across restarts. Set `CAMPUS_DATABASE_PATH` to use a different database file.

## Features

| Workspace | What you can explore |
|---|---|
| **Overview** | Live counts, faculty distribution, enrollment activity, grade summaries and a grade-review queue |
| **Students & lecturers** | Searchable records and department assignments |
| **Academic structure** | Faculties, departments and course catalog with linked records |
| **Enrollments & grades** | Course registrations, status fields and marks linked to enrollments |
| **Announcements** | Create and edit campus messages and publication status |
| **Workspace controls** | Responsive navigation, record dialogs, pagination, keyboard focus and reduced-motion support |

## Architecture

```mermaid
flowchart LR
    Browser[Browser workspace] --> Routes[Next.js App Router]
    Routes --> Reads[Server-side queries]
    Browser --> Actions[Server actions]
    Actions --> Validation[Field validation]
    Validation --> DB[(SQLite)]
    Reads --> DB
```

The app uses React and TypeScript for the interface, Next.js server components and actions for reads and writes, and SQLite for local persistence. Foreign keys and uniqueness constraints protect linked records.

### Project map

```text
app/
├── page.tsx              # Overview and live dashboard queries
├── [module]/             # Directory routes
├── actions.ts            # Validated create and update actions
├── api/                  # Enrollment CSV export
├── hexon.css             # Dashboard styles
├── workspace.css         # Directory and dialog styles
└── motion.css            # Motion and reduced-motion styles
components/               # Shell, dashboard, directories and controls
lib/
├── db.ts                 # SQLite schema, seed data and queries
├── modules.ts            # Module definitions and editable fields
├── presentation.ts       # Directory labels and columns
└── motion.ts             # Shared motion hooks
public/                   # Local font and README artwork
tests/                    # Playwright visual, motion and mutation audits
```

## Commands

| Command | Purpose |
|---|---|
| `npm run dev` | Start the development server on port 3001 |
| `npm run build` | Create the production build |
| `npm run start` | Serve the production build on port 3001 |
| `npm run test:visual` | Audit routes, dialogs, filters and responsive layout |
| `npm run test:motion` | Audit navigation, transitions, charts and reduced motion |
| `npx tsc --noEmit` | Check TypeScript types |

## Verification

With the development server running, install Chromium and run the audits from another terminal.

```bash
npx playwright install chromium
npm run test:visual
npm run test:motion
```

The audits write screenshots under `test-results/`. Set `PREVIEW_URL` to test a different local server.

The mutation audit creates and edits a test faculty. Run it only against an isolated server and database. In PowerShell, start the isolated server with the following commands.

```powershell
$env:CAMPUS_AUDIT = '1'
$env:CAMPUS_DATABASE_PATH = Join-Path (Get-Location) 'data/audit-only.sqlite'
npx next dev -H 127.0.0.1 -p 3002
```

In a second terminal, run `node tests/mutation-audit.mjs`. The test checks the isolated-server response header before writing.

## Scope and safety

- Local preview with fictional seed records. SQLite is stored on the server filesystem.
- Sign-in, authorization, a student portal, record deletion and PostgreSQL deployment remain unimplemented.
- Production use requires access controls, appropriate data protection, backups and a deployment review.

---

<p align="center">Built by <a href="https://github.com/Shariif-Cabdiraxman">Shariif Cabdiraxman</a> · <a href="https://github.com/Shariif-Cabdiraxman?tab=repositories">Explore more projects</a></p>
