import "server-only";
import { redirect } from "next/navigation";
import { getDb } from "@/lib/db";
import { createClient } from "@/lib/supabase/server";

export interface AuthClaims {
  authId: string;
  email: string | null;
}

export interface AppUser {
  id: string;
  email: string;
  fullName: string;
  authProviderId: string;
}

interface UserRow {
  id: string;
  email: string;
  full_name: string;
  auth_provider_id: string;
}

function mapUserRow(row: UserRow): AppUser {
  return {
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    authProviderId: row.auth_provider_id,
  };
}

/**
 * Reads and verifies the current session claims via Supabase `getClaims()`.
 * Returns null when unauthenticated or when claims cannot be verified.
 */
export async function getAuthClaims(): Promise<AuthClaims | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();

  if (error || !data?.claims?.sub) {
    return null;
  }

  return {
    authId: data.claims.sub,
    email: typeof data.claims.email === "string" ? data.claims.email : null,
  };
}

/**
 * Looks up the application `public.users` row strictly by `auth_provider_id`.
 * Never matches or links an existing row by email.
 */
export async function getCurrentUser(): Promise<AppUser | null> {
  const claims = await getAuthClaims();
  if (!claims) {
    return null;
  }

  const sql = getDb();
  const rows = await sql<UserRow[]>`
    SELECT id, email, full_name, auth_provider_id
    FROM public.users
    WHERE auth_provider_id = ${claims.authId}
    LIMIT 1
  `;

  return rows[0] ? mapUserRow(rows[0]) : null;
}

/**
 * Returns the authenticated app user from `public.users` (looked up strictly
 * by `auth_provider_id` from verified JWT claims), or redirects to `/login`.
 *
 * Call this inside `<Suspense>` in Server Components and outside any
 * `try/catch` in Server Actions so `redirect()` is never swallowed.
 */
export async function requireUser(): Promise<AppUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  return user;
}

/**
 * Finds the `public.users` row by `auth_provider_id`, creating one if missing.
 *
 * SECURITY: NEVER links an existing row by matching `email`. If an existing
 * row already uses the same email with a different or NULL `auth_provider_id`,
 * the INSERT fails on the UNIQUE(email) constraint rather than taking it over.
 */
export async function ensureCurrentUserRow(
  authId: string,
  email: string
): Promise<AppUser> {
  const sql = getDb();

  const existing = await sql<UserRow[]>`
    SELECT id, email, full_name, auth_provider_id
    FROM public.users
    WHERE auth_provider_id = ${authId}
    LIMIT 1
  `;

  if (existing[0]) {
    return mapUserRow(existing[0]);
  }

  const defaultFullName = email.split("@")[0]?.trim() || "User";

  const inserted = await sql<UserRow[]>`
    INSERT INTO public.users (email, full_name, auth_provider_id)
    VALUES (${email}, ${defaultFullName}, ${authId})
    ON CONFLICT (auth_provider_id) DO NOTHING
    RETURNING id, email, full_name, auth_provider_id
  `;

  if (inserted[0]) {
    return mapUserRow(inserted[0]);
  }

  // Handle a concurrent insert with the same auth_provider_id.
  const refetched = await sql<UserRow[]>`
    SELECT id, email, full_name, auth_provider_id
    FROM public.users
    WHERE auth_provider_id = ${authId}
    LIMIT 1
  `;

  if (!refetched[0]) {
    throw new Error("Could not create or load user profile.");
  }

  return mapUserRow(refetched[0]);
}
