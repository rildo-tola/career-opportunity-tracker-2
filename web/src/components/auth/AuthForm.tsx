"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { AuthFormState } from "@/app/auth/actions";

interface AuthFormProps {
  mode: "login" | "signup";
  action: (
    prevState: AuthFormState,
    formData: FormData
  ) => Promise<AuthFormState>;
}

const INITIAL_STATE: AuthFormState = {
  fieldErrors: {},
  formError: null,
  message: null,
};

export function AuthForm({ mode, action }: AuthFormProps) {
  const [state, formAction, isPending] = useActionState(action, INITIAL_STATE);

  const isLogin = mode === "login";
  const heading = isLogin ? "Log in" : "Create an account";
  const subheading = isLogin
    ? "Sign in with your email and password."
    : "Sign up with your email and a password of at least 8 characters.";
  const submitLabel = isLogin ? "Log in" : "Sign up";
  const pendingLabel = isLogin ? "Logging in..." : "Creating account...";
  const alternateHref = isLogin ? "/signup" : "/login";
  const alternatePrompt = isLogin
    ? "Don't have an account?"
    : "Already have an account?";
  const alternateLabel = isLogin ? "Sign up" : "Log in";

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F7F5F0] px-4 py-12 text-stone-900">
      <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold tracking-tight text-stone-900">
            {heading}
          </h1>
          <p className="mt-1 text-sm text-stone-600">{subheading}</p>
        </div>

        <form action={formAction} className="space-y-4" noValidate>
          {state.formError && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
            >
              {state.formError}
            </div>
          )}

          {state.message && (
            <div
              role="status"
              className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800"
            >
              {state.message}
            </div>
          )}

          <div className="space-y-1">
            <label
              htmlFor="email"
              className="block text-sm font-medium text-stone-800"
            >
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              disabled={isPending}
              aria-invalid={Boolean(state.fieldErrors.email?.[0])}
              aria-describedby={
                state.fieldErrors.email?.[0] ? "email-error" : undefined
              }
              className="min-h-11 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 shadow-xs focus:border-[#1B4332] focus:outline-none focus:ring-2 focus:ring-[#1B4332]/20 disabled:opacity-60"
            />
            {state.fieldErrors.email?.[0] && (
              <p id="email-error" role="alert" className="text-xs text-red-700">
                {state.fieldErrors.email[0]}
              </p>
            )}
          </div>

          <div className="space-y-1">
            <label
              htmlFor="password"
              className="block text-sm font-medium text-stone-800"
            >
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete={isLogin ? "current-password" : "new-password"}
              minLength={8}
              required
              disabled={isPending}
              aria-invalid={Boolean(state.fieldErrors.password?.[0])}
              aria-describedby={
                state.fieldErrors.password?.[0] ? "password-error" : undefined
              }
              className="min-h-11 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 shadow-xs focus:border-[#1B4332] focus:outline-none focus:ring-2 focus:ring-[#1B4332]/20 disabled:opacity-60"
            />
            {state.fieldErrors.password?.[0] && (
              <p id="password-error" role="alert" className="text-xs text-red-700">
                {state.fieldErrors.password[0]}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="min-h-11 w-full rounded-lg bg-[#1B4332] px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-[#143326] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPending ? pendingLabel : submitLabel}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-stone-600">
          {alternatePrompt}{" "}
          <Link
            href={alternateHref}
            className="font-medium text-[#1B4332] underline-offset-2 hover:underline"
          >
            {alternateLabel}
          </Link>
        </p>
      </div>
    </main>
  );
}
