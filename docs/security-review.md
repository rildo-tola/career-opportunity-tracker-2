# Security Review (`web/`)

Date: 2026-12-29  
Scope: Next.js 16 App Router application in `web/` (checked against installed Next.js docs in `web/node_modules/next/dist/docs`).

> Note: `web/.env.local` was not opened, no secrets were printed, and no database queries or writes were executed.

## Inventory

### Server Actions (`"use server"`)
- `web/src/app/auth/actions.ts`: `loginAction`, `signupAction`, `logoutAction`
- `web/src/app/opportunities/actions.ts`: `createOpportunityAction`, `updateOpportunityAction`, `deleteOpportunityAction`

### Route Handlers (`route.ts` / `route.js`)
- None

### Pages That Read Data / Enforce Auth
- `web/src/app/page.tsx` (`/`) — calls `requireUser()`, reads `getOpportunitiesForUser` and `getOpportunityStats`
- `web/src/app/opportunities/new/page.tsx` (`/opportunities/new`) — calls `requireUser()` (submits via `createOpportunityAction`)
- `web/src/app/opportunities/[id]/page.tsx` (`/opportunities/[id]`) — calls `requireUser()`, reads `getOpportunityById`
- `web/src/app/opportunities/[id]/edit/page.tsx` (`/opportunities/[id]/edit`) — calls `requireUser()`, reads `getOpportunityById`

### Supabase Client Usage
- `web/src/lib/supabase/server.ts` — defines `createClient()` via `createServerClient` from `@supabase/ssr`
- `web/src/proxy.ts` — calls `createServerClient` and `supabase.auth.getClaims()`
- `web/src/lib/current-user.ts` — `getAuthClaims()` calls `createClient()` and `supabase.auth.getClaims()`
- `web/src/app/auth/actions.ts` — calls `createClient()` for `signInWithPassword`, `signUp`, and `signOut`

## Findings & Fixes (All 10 Checks)

| # | Check | Initial Status | Final Status | Evidence | Fix Applied |
| --- | --- | --- | --- | --- | --- |
| 1 | Each Server Action and data page calls `requireUser()` itself (not relying on `proxy.ts`) | PASS | PASS | All 4 pages call `await requireUser()` inside `<Suspense>`. `createOpportunityAction`, `updateOpportunityAction`, and `deleteOpportunityAction` each call `await requireUser()` at the top outside `try/catch`. `proxy.ts` only refreshes session cookies/headers. | None |
| 2 | Every select/update/delete on `opportunities` filters by the signed-in user's id; never from client | PASS | PASS | `getOpportunitiesForUser` and `opportunity-stats.ts` filter by `WHERE user_id = ${userId}`. `getOpportunityById`, `updateOpportunity`, and `deleteOpportunity` filter by `WHERE id = ${id} AND user_id = ${userId}`. `userId` always comes from `requireUser()`. | None |
| 3 | All inputs, including record ids, are validated with Zod; only allowed fields are written | FAIL | PASS | Form bodies are validated with `createOpportunitySchema` / `authSchema` and only explicit fields are written. Previously, record `id` values used a regex `UUID_REGEX` in `isUuid()` instead of Zod. | Updated `web/src/lib/opportunity-params.ts` so `isUuid()` validates with `z.uuid().safeParse(value).success`. |
| 4 | SQL uses Postgres.js tagged templates only; no `sql.unsafe` or string building | PASS | PASS | All queries in `current-user.ts`, `opportunities.ts`, and `opportunity-stats.ts` use `sql\`...\`` tagged templates, nested `sql\`...\`` fragments, or `sql([...])`. Zero `sql.unsafe` or string concatenation found. | None |
| 5 | `users` row creation/linking at signup cannot claim an existing row by matching email | PASS | PASS | `ensureCurrentUserRow(authId, email)` in `current-user.ts` queries strictly by `WHERE auth_provider_id = ${authId}` and inserts with `ON CONFLICT (auth_provider_id) DO NOTHING`. Never matches or updates by `email`; email collision fails on `UNIQUE(email)` and signs the user out with a generic error. | None |
| 6 | No per-user data is cached across users (`"use cache"`, `cacheLife`, `cacheTag`) | PASS | PASS | Zero occurrences of `"use cache"`, `cacheLife`, or `cacheTag` in `web/src`. Auth reads sit behind `<Suspense>` boundaries. | None |
| 7 | Errors shown to users never include DB or auth internals; `error` and `not-found` boundaries exist | PASS | PASS | Actions return generic strings and log only error codes. `web/src/app/error.tsx`, `web/src/app/opportunities/error.tsx`, and `web/src/app/opportunities/[id]/not-found.tsx` exist and render generic messages. (No global `web/src/app/not-found.tsx`; Next.js uses its default 404.) | None |
| 8 | Login/signup redirects cannot send a user to an external URL | PASS | PASS | All `redirect()` targets are hardcoded internal paths (`"/"`, `"/login"`, or `` `/opportunities/${uuid}` ``). No redirect query parameter is read from the request. | None |
| 9 | No secret exposed through `NEXT_PUBLIC_` or passed to client components; DB modules are server-only | FAIL | PASS | Only `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` are public, and no `"use client"` file imports DB/server modules. Previously, DB/DAL modules lacked build-time `import "server-only";` guards. | Added `import "server-only";` at the top of `db.ts`, `opportunities.ts`, `opportunity-stats.ts`, `current-user.ts`, and `supabase/server.ts`. |
| 10 | No code reads tables through `supabase.from()` or `.rpc()` | PASS | PASS | Zero `.from(` or `.rpc(` calls on Supabase (only `Array.from(...)` appears). All table access uses `postgres.js` (`getDb()`). | None |

## Changed Files
- `web/src/lib/opportunity-params.ts`
- `web/src/lib/db.ts`
- `web/src/lib/opportunities.ts`
- `web/src/lib/opportunity-stats.ts`
- `web/src/lib/current-user.ts`
- `web/src/lib/supabase/server.ts`
- `docs/security-review.md`
