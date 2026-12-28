import Link from "next/link";
import { logoutAction } from "@/app/auth/actions";
import { getAuthClaims } from "@/lib/current-user";

/**
 * Server Component that displays the current signed-in user's email and a
 * Log out button, or Log in / Sign up links when signed out.
 *
 * Always render this inside a `<Suspense>` boundary because `cacheComponents`
 * is enabled in `next.config.ts`.
 */
export async function HeaderAuth() {
  const claims = await getAuthClaims();

  if (!claims) {
    return (
      <div className="flex items-center gap-2 text-sm">
        <Link
          href="/login"
          className="rounded-lg border border-stone-200 bg-white px-3 py-2 font-medium text-stone-700 shadow-xs transition-colors hover:bg-stone-100"
        >
          Log in
        </Link>
        <Link
          href="/signup"
          className="rounded-lg border border-stone-200 bg-white px-3 py-2 font-medium text-stone-700 shadow-xs transition-colors hover:bg-stone-100"
        >
          Sign up
        </Link>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 text-sm">
      <span className="max-w-[200px] truncate text-stone-700">
        {claims.email ?? "Signed in"}
      </span>
      <form action={logoutAction}>
        <button
          type="submit"
          className="rounded-lg border border-stone-200 bg-white px-3 py-2 font-medium text-stone-700 shadow-xs transition-colors hover:bg-stone-100"
        >
          Log out
        </button>
      </form>
    </div>
  );
}
