"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { DEV_USER_ID } from "@/lib/dev-user";
import { deleteOpportunity, updateOpportunity } from "@/lib/opportunities";
import { isUuid } from "@/lib/opportunity-params";
import { createOpportunitySchema } from "@/lib/opportunity-schema";
import type { CreateOpportunityState } from "../new/actions";

export interface DeleteOpportunityState {
  error: string | null;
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
 * Server Action that validates the target UUID and form fields, updates the
 * opportunity scoped to `DEV_USER_ID`, revalidates list/detail/dashboard, and
 * redirects back to the detail page.
 */
export async function updateOpportunityAction(
  id: string,
  _prevState: CreateOpportunityState,
  formData: FormData
): Promise<CreateOpportunityState> {
  if (!isUuid(id)) {
    return {
      fieldErrors: {},
      formError: "Invalid opportunity ID.",
    };
  }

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

  let updatedId: string | null;
  try {
    updatedId = await updateOpportunity(DEV_USER_ID, id, parsed.data);
  } catch (error) {
    console.error(
      "Failed to update opportunity (code):",
      getDatabaseErrorCode(error)
    );
    return {
      fieldErrors: {},
      formError: "Could not save changes. Please try again.",
    };
  }

  if (!updatedId) {
    return {
      fieldErrors: {},
      formError: "This opportunity no longer exists or you do not have access to it.",
    };
  }

  revalidatePath("/");
  revalidatePath(`/opportunities/${updatedId}`);
  revalidatePath("/db-opportunities");
  revalidatePath(`/db-opportunities/${updatedId}`);
  revalidatePath("/db-dashboard");
  redirect(`/opportunities/${updatedId}`);
}

/**
 * Server Action that validates the target UUID, deletes the opportunity scoped
 * to `DEV_USER_ID`, revalidates list/detail/dashboard, and redirects to the list.
 */
export async function deleteOpportunityAction(
  id: string,
  _prevState: DeleteOpportunityState,
  _formData: FormData
): Promise<DeleteOpportunityState> {
  void _formData;

  if (!isUuid(id)) {
    return { error: "Invalid opportunity ID." };
  }

  let deletedId: string | null;
  try {
    deletedId = await deleteOpportunity(DEV_USER_ID, id);
  } catch (error) {
    console.error(
      "Failed to delete opportunity (code):",
      getDatabaseErrorCode(error)
    );
    return { error: "Could not delete the opportunity. Please try again." };
  }

  if (!deletedId) {
    return {
      error: "This opportunity no longer exists or you do not have access to it.",
    };
  }

  revalidatePath("/");
  revalidatePath(`/opportunities/${deletedId}`);
  revalidatePath("/db-opportunities");
  revalidatePath(`/db-opportunities/${deletedId}`);
  revalidatePath("/db-dashboard");
  redirect("/");
}
