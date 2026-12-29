import "server-only";
import postgres, { type Sql } from "postgres";

/**
 * Server-only PostgreSQL client using postgres.js.
 *
 * Usage (in Server Components, Server Actions, or Route Handlers only):
 *   import { getDb } from "@/lib/db";
 *   const sql = getDb();
 *   const rows = await sql`SELECT 1 AS ok`;
 *
 * NEVER import this module into Client Components ("use client").
 * Always use tagged template literals (`sql`...``) so values are parameterized
 * and protected against SQL injection.
 */

const globalForDb = globalThis as unknown as {
  postgresClient?: Sql;
};

/**
 * Returns a shared PostgreSQL client configured from `process.env.DATABASE_URL`.
 * Lazily initialized so builds without `.env.local` do not fail at import time.
 */
export function getDb(): Sql {
  if (typeof window !== "undefined") {
    throw new Error("getDb() can only be called in server-side code.");
  }

  if (globalForDb.postgresClient) {
    return globalForDb.postgresClient;
  }

  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error(
      "Missing DATABASE_URL environment variable. Add it to web/.env.local before querying the database."
    );
  }

  const client = postgres(databaseUrl, {
    // Disabling prepared statements ensures compatibility with Supabase
    // transaction-mode connection pooling (PgBouncer).
    prepare: false,
    max: 10,
  });

  // Reuse the client across Next.js hot reloads in development to avoid
  // exhausting database connections.
  if (process.env.NODE_ENV !== "production") {
    globalForDb.postgresClient = client;
  }

  return client;
}
