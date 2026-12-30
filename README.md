# Career Opportunity Tracker 2.0

**Live:** https://career-opportunity-tracker-2.vercel.app/

![Dashboard](docs/screenshots/dashboard.png)
![Mobile view](docs/screenshots/mobile.png)

## Features
- Sign up, log in and log out
- Create, edit and delete internship and freelance opportunities
- Separate status stages for each type
- Filtering and dashboard statistics
- Each user sees only their own data

A full-stack web application that helps students and early-career professionals organise internship applications and freelance opportunities in one central place, with private accounts and personal dashboards for managing records.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js, TypeScript, Tailwind CSS |
| Backend | Next.js server-side functionality |
| Database | PostgreSQL (Supabase via Postgres.js) |
| Package Manager | pnpm |
| Authentication | Supabase Auth |
| Testing | Vitest |
| Hosting | Vercel |

## Security
- Ownership is checked on the server
- Row Level Security is on, and public API access to the tables is denied
- Secrets are kept in environment variables, outside Git
- Email confirmation is off so the demo is easy to try. Please don't enter
  sensitive data. Passwords need at least 8 characters.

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

## Run locally
1. Clone the repo and create a Supabase project.
2. Run `database/schema.sql` in the Supabase SQL Editor.
3. Copy `web/.env.example` to `web/.env.local` and fill in your values.
4. In the `web` folder:

```bash
pnpm install
pnpm dev     # http://localhost:3000
pnpm test
```

## Tests
Run `pnpm test` from the `web/` directory.

## Security
- Ownership is checked on the server
- Row Level Security is on, and public API access to the tables is denied
- Secrets are kept in environment variables, outside Git
- Email confirmation is off for easy demo access, so please don't enter sensitive data
- Passwords need at least 8 characters

## How I Built It
I wrote requirements and a spec first, used an AI coding agent to help implement it,
then tested and reviewed security before deploying.

## What I Learned
- How to add sign up, log in and log out with Supabase Auth, and enforce server-side ownership checks so users can only access their own records.
- How to deploy a Next.js app from a subfolder to Vercel, set environment variables, and fix a build that failed because Vercel used the wrong pnpm version.
