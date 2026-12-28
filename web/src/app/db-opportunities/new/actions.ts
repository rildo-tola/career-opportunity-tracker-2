"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { DEV_USER_ID } from "@/lib/dev-user";
import { createOpportunity } from "@/lib/opportunities";
import {
  createOpportunitySchema,
  type CreateOpportunityFieldName,
} from "@/lib/opportunity-schema";

export interface CreateOpportunityState {
  fieldErrors: Partial<Record<CreateOpportunityFieldName, string[]>>;
  formError: string | null;
}

function readStringField(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function getDatabaseErrorCode(error: unknown): string {
  if (typeof error === "object" && error !== null && "code" in error) {
    const code = (error as { code: unknown }).code;
    if (typeof code === "string" || typeof code === "number") {
      return String(code);
    }
  }
  return "UNKNOWN";
}

/**
 * Server Action that validates form fields, inserts a new opportunity for
 * `DEV_USER_ID` (never accepting `user_id` from form input), revalidates list
 * and dashboard routes, and redirects to the new detail page.
 */
export async function createOpportunityAction(
  _prevState: CreateOpportunityState,
  formData: FormData
): Promise<CreateOpportunityState> {
  const rawInput = {
    type: readStringField(formData, "type"),
    organization_name: readStringField(formData, "organization_name"),
    title: readStringField(formData, "title"),
    status: readStringField(formData, "status"),
    description: readStringField(formData, "description"),
    location: readStringField(formData, "location"),
    work_arrangement: readStringField(formData, "work_arrangement"),
    source_url: readStringField(formData, "source_url"),
    contact_name: readStringField(formData, "contact_name"),
    contact_email: readStringField(formData, "contact_email"),
    deadline: readStringField(formData, "deadline"),
    notes: readStringField(formData, "notes"),
  };

  const parsed = createOpportunitySchema.safeParse(rawInput);

  if (!parsed.success) {
    return {
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
      formError: null,
    };
  }

  let createdId: string;
  try {
    createdId = await createOpportunity(DEV_USER_ID, parsed.data);
  } catch (error) {
    console.error("Failed to create opportunity (code):", getDatabaseErrorCode(error));
    return {
      fieldErrors: {},
      formError: "Could not save the opportunity. Please try again.",
    };
  }

  revalidatePath("/");
  revalidatePath("/db-opportunities");
  revalidatePath("/db-dashboard");
  redirect(`/opportunities/${createdId}`);
}
