# Career Opportunity Tracker 2.0

**Status:** in development

A full-stack web application that helps students and early-career professionals organise internship applications and freelance opportunities in one central place, with private accounts and personal dashboards for managing records.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js, TypeScript, Tailwind CSS |
| Backend | Next.js server-side functionality |
| Database | PostgreSQL (Supabase via Postgres.js) |
| Package Manager | pnpm |

## Folder Structure

```text
.
├── database/
│   └── schema.sql
├── docs/
│   ├── database-design.md
│   ├── requirements.md
│   ├── technical-plan.md
│   ├── user-flows.md
│   └── user-stories.md
└── web/
    ├── public/
    ├── src/
    ├── .env.example
    └── package.json
```

## Local Setup

1. Install dependencies from the `web/` directory:
   ```powershell
   cd web
   pnpm.cmd install
   ```
2. Copy `web/.env.example` to `web/.env.local` and fill in the required environment values.
3. Start the development server:
   ```powershell
   pnpm.cmd dev
   ```
