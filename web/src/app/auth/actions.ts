"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { authSchema, type AuthFieldName } from "@/lib/auth-schema";
import { ensureCurrentUserRow, getAuthClaims } from "@/lib/current-user";
import { createClient } from "@/lib/supabase/server";

export interface AuthFormState {
  fieldErrors: Partial<Record<AuthFieldName, string[]>>;
  formError: string | null;
  message?: string | null;
}

function readStringField(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function getErrorCode(error: unknown): string {
  if (typeof error === "object" && error !== null && "code" in error) {
    const code = (error as { code: unknown }).code;
    if (typeof code === "string" || typeof code === "number") {
      return String(code);
    }
  }
  return "UNKNOWN";
}

export async function loginAction(
  _prevState: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const parsed = authSchema.safeParse({
    email: readStringField(formData, "email"),
    password: readStringField(formData, "password"),
  });

  if (!parsed.success) {
    return {
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
      formError: null,
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    return {
      fieldErrors: {},
      formError: "Invalid email or password.",
    };
  }

  try {
    const claims = await getAuthClaims();
    if (!claims?.email) {
      await supabase.auth.signOut();
      return {
        fieldErrors: {},
        formError: "Could not sign you in. Please try again.",
      };
    }
    await ensureCurrentUserRow(claims.authId, claims.email);
  } catch (err) {
    console.error("Failed to ensure user row after login (code):", getErrorCode(err));
    await supabase.auth.signOut();
    return {
      fieldErrors: {},
      formError: "Could not sign you in. Please try again.",
    };
  }

  revalidatePath("/");
  redirect("/");
}

export async function signupAction(
  _prevState: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const parsed = authSchema.safeParse({
    email: readStringField(formData, "email"),
    password: readStringField(formData, "password"),
  });

  if (!parsed.success) {
    return {
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
      formError: null,
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    return {
      fieldErrors: {},
      formError: "Could not create your account. Please try again.",
    };
  }

  // If email confirmation is enabled, Supabase returns no session until confirmed.
  if (!data.session) {
    return {
      fieldErrors: {},
      formError: null,
      message: "Check your email to confirm your account, then log in.",
    };
  }

  try {
    const claims = await getAuthClaims();
    if (!claims?.email) {
      await supabase.auth.signOut();
      return {
        fieldErrors: {},
        formError: "Could not create your account. Please try again.",
      };
    }
    await ensureCurrentUserRow(claims.authId, claims.email);
  } catch (err) {
    console.error("Failed to ensure user row after signup (code):", getErrorCode(err));
    await supabase.auth.signOut();
    return {
      fieldErrors: {},
      formError: "Could not create your account. Please try again.",
    };
  }

  revalidatePath("/");
  redirect("/");
}

export async function logoutAction(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/");
  redirect("/login");
}
