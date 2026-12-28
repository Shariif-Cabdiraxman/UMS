<h1 align="center">UMS · Campus Enterprise</h1>
<p align="center"><strong>University Management System for academic records and campus operations.</strong></p>

<p align="center">
  <a href="https://nextjs.org/"><img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-000000?logo=next.js&logoColor=white"></a>
  <a href="https://react.dev/"><img alt="React 19" src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=101516"></a>
  <a href="https://www.typescriptlang.org/"><img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white"></a>
  <a href="https://tailwindcss.com/"><img alt="Tailwind CSS v4" src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss&logoColor=white"></a>
  <a href="https://sqlite.org/"><img alt="SQLite" src="https://img.shields.io/badge/SQLite-003B57?logo=sqlite&logoColor=white"></a>
  <a href="#verification"><img alt="Playwright audits" src="https://img.shields.io/badge/Playwright-Audits-2EAD33?logo=playwright&logoColor=white"></a>
  <a href="#scope-and-safety"><img alt="Local preview" src="https://img.shields.io/badge/Status-Local%20preview-D99A3D"></a>
</p>

<p align="center">
  <a href="#quick-start">Quick start</a> ·
  <a href="#workspace">Workspace</a> ·
  <a href="#architecture">Architecture</a> ·
  <a href="#data-model">Data model</a> ·
  <a href="#verification">Verification</a> ·
  <a href="#scope-and-safety">Scope and safety</a>
</p>

---

## Overview

UMS combines a live academic dashboard with eight record directories. Administrators can explore faculty and department structure, maintain student and lecturer records, manage course enrollments, record grades, and publish campus announcements. Changes are stored in a local SQLite database.

> [!WARNING]
> This is a local development preview using fictional seed data. Sign-in and server-side authorization are not implemented. Keep it off public networks and do not enter real student information.

## Quick start

### Requirements

| Component | Requirement |
|---|---|
| Node.js | 24 or newer, with `node:sqlite` |
| Package manager | npm |
| Storage | Writable local filesystem for the SQLite database |

### Install and run

```bash
git clone https://github.com/Shariif-Cabdiraxman/UMS.git
cd UMS
npm ci
npm run dev
```

Open [http://127.0.0.1:3001](http://127.0.0.1:3001). On first use, the app creates `data/campus.sqlite` and seeds fictional records. Subsequent starts use the same database.

For a production build of the local preview, run `npm run build` followed by `npm run start`. Both default commands bind to the loopback interface.

## Workspace

| Route | Capability |
|---|---|
| `/` | Overview with live metrics, student distribution, enrollment activity, academic performance and a grade-review queue |
| `/students` | Student names, email addresses, departments and status |
| `/lecturers` | Teaching staff and department assignments |
| `/faculties` | Faculty directory and department counts |
| `/departments` | Departments linked to faculties, with course counts |
| `/courses` | Course codes, names and department ownership |
| `/enrollments` | Student-course registrations, terms and status |
| `/grades` | Marks linked to enrollments |
| `/announcements` | Campus messages and publication status |

### Working with records

- Use the sidebar or press **Ctrl+K** to find a workspace.
- Search directories, sort column headers, apply available filters and change the page size.
- Open a record to view details or edit its fields. Use **Add** to create a record.
- Select rows with checkboxes to track the current selection.
- Use the overview’s date range and faculty legend to explore distribution counts or shares.
- Download enrollment data from the workspace’s export control. The CSV endpoint is `/api/enrollments/export`.

### Interface and accessibility

The responsive shell includes collapsible navigation, a mobile drawer, focus indicators, keyboard-operated menus and dialogs, and status notifications. Motion styles honor the system’s reduced-motion preference. Dashboard charts and metrics update from database queries.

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

| Layer | Implementation |
|---|---|
| Interface | React 19, TypeScript, Tailwind CSS v4, CSS and Lucide icons |
| Routing | Next.js App Router with a shared `[module]` directory route |
| Writes | Server actions validate fields and use parameterized SQLite statements |
| Persistence | Node.js built-in `node:sqlite`, foreign keys and uniqueness constraints |
| Verification | Playwright browser audits and TypeScript checks |

### Project map

```text
app/
├── page.tsx              # Overview queries and dashboard
├── [module]/             # Academic record directories
├── actions.ts            # Create and update server actions
├── api/                  # Enrollment CSV export
├── hexon.css             # Dashboard styling
├── workspace.css         # Directory and dialog styling
└── motion.css            # Motion and reduced-motion styles
components/               # Shell, dashboard, directories and controls
lib/
├── db.ts                 # Schema, seed data and database helpers
├── modules.ts            # Module names and editable fields
├── presentation.ts       # Directory labels and columns
└── motion.ts             # Shared motion hooks
public/                   # Local Inter font and its license
tests/                    # Browser and isolated mutation audits
```

## Data model

```mermaid
erDiagram
    FACULTIES ||--o{ DEPARTMENTS : contains
    DEPARTMENTS ||--o{ STUDENTS : includes
    DEPARTMENTS ||--o{ LECTURERS : includes
    DEPARTMENTS ||--o{ COURSES : offers
    LECTURERS o|--o{ COURSES : teaches
    STUDENTS ||--o{ ENROLLMENTS : registers
    COURSES ||--o{ ENROLLMENTS : receives
    ENROLLMENTS ||--o| GRADES : has
```

Announcements are stored separately. The initial seed contains 5 faculties, 5 departments, 5 lecturers, 5 courses, 60 students, 60 enrollments, 45 grades and 2 announcements. These counts change as records are edited or created.

The database enforces unique student emails and course codes, one enrollment per student/course/term, one grade per enrollment, and marks from 0 to 100.

### Configuration

| Setting | Default | Purpose |
|---|---|---|
| `CAMPUS_DATABASE_PATH` | `data/campus.sqlite` | Override the SQLite file path |
| `PREVIEW_URL` | `http://127.0.0.1:3001` | Target for visual and motion audits |
| `CAMPUS_AUDIT` | Unset | Enable the isolated audit response header when the database path ends in `audit-only.sqlite` |
| `CAMPUS_HTTPS` | Unset | Set to `1` at build time to send HSTS through a trusted HTTPS proxy |

The app sends framing, content-type, referrer, permissions and cross-origin security headers. Its content security policy allows inline scripts and styles required by the current Next.js rendering setup. Development also permits evaluation and WebSocket connections for tooling.

Use an existing writable parent directory for a custom database path. Back up the database before changing or replacing local data. Removing it while the app is stopped causes a fresh seed on the next start and permanently discards its local changes unless backed up.

## Commands

| Command | Purpose |
|---|---|
| `npm run dev` | Start the development server on port 3001 |
| `npm run build` | Create the production build |
| `npm run start` | Serve the production build on port 3001 |
| `npm run typecheck` | Check TypeScript types |
| `npm run test:visual` | Check routes, dialogs, filtering, sorting and mobile layout |
| `npm run test:motion` | Check navigation, selection, pagination, dialogs, charts and reduced motion |

## Verification

Install Chromium once, start the app, then run the audits in another terminal.

```bash
npx playwright install chromium
npm run test:visual
npm run test:motion
```

The audits use browser assertions and do not save screenshots. Set `PREVIEW_URL` to point them at another local preview.

### Isolated mutation audit

The mutation test creates and edits a faculty and checks persistence and duplicate validation. Start a separate server with a dedicated database in PowerShell.

```powershell
$env:CAMPUS_AUDIT = '1'
$env:CAMPUS_DATABASE_PATH = Join-Path (Get-Location) 'data/audit-only.sqlite'
npx next dev -H 127.0.0.1 -p 3002
```

In another terminal, run `node tests/mutation-audit.mjs`. The test checks the isolated-server response header before writing.

## Troubleshooting

| Issue | Check |
|---|---|
| Port 3001 is in use | Stop the other local server or run `npx next dev -H 127.0.0.1 -p 3003` |
| SQLite fails to open | Confirm Node.js 24+ and write access to the database directory |
| Playwright cannot launch Chromium | Run `npx playwright install chromium` |
| A record cannot be saved | Check required fields, unique values and referenced records |
| PowerShell blocks npm scripts | Use `npm.cmd` in place of `npm` |

## Scope and safety

This preview supports local exploration and development. Authentication, server-side role enforcement, record deletion, a student portal and PostgreSQL deployment remain unimplemented. Production use requires access controls, data protection, backups and a deployment review. Do not expose the current app publicly.

See [Contributing](CONTRIBUTING.md) and the [security policy](SECURITY.md) for verification and reporting guidance.

---

<p align="center">Built by <a href="https://github.com/Shariif-Cabdiraxman">Shariif Cabdiraxman</a> · <a href="https://github.com/Shariif-Cabdiraxman?tab=repositories">Explore more projects</a></p>
