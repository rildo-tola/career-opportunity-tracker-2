"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/lib/current-user";
import {
  createOpportunity,
  deleteOpportunity,
  updateOpportunity,
} from "@/lib/opportunities";
import { isUuid } from "@/lib/opportunity-params";
import {
  createOpportunitySchema,
  type CreateOpportunityFieldName,
} from "@/lib/opportunity-schema";

export interface CreateOpportunityState {
  fieldErrors: Partial<Record<CreateOpportunityFieldName, string[]>>;
  formError: string | null;
}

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

function readOpportunityInput(formData: FormData) {
  return {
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
}

/**
 * Server Action that validates form fields, inserts a new opportunity scoped to
 * the authenticated user (never accepting `user_id` from form input),
 * revalidates the dashboard, and redirects to the new detail page.
 */
export async function createOpportunityAction(
  _prevState: CreateOpportunityState,
  formData: FormData
): Promise<CreateOpportunityState> {
  const user = await requireUser();

  const parsed = createOpportunitySchema.safeParse(
    readOpportunityInput(formData)
  );

  if (!parsed.success) {
    return {
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
      formError: null,
    };
  }

  let createdId: string;
  try {
    createdId = await createOpportunity(user.id, parsed.data);
  } catch (error) {
    console.error(
      "Failed to create opportunity (code):",
      getDatabaseErrorCode(error)
    );
    return {
      fieldErrors: {},
      formError: "Could not save the opportunity. Please try again.",
    };
  }

  revalidatePath("/");
  redirect(`/opportunities/${createdId}`);
}

/**
 * Server Action that validates the target UUID and form fields, updates the
 * opportunity scoped to the authenticated user, revalidates the dashboard and
 * detail route, and redirects back to the detail page.
 */
export async function updateOpportunityAction(
  id: string,
  _prevState: CreateOpportunityState,
  formData: FormData
): Promise<CreateOpportunityState> {
  const user = await requireUser();

  if (!isUuid(id)) {
    return {
      fieldErrors: {},
      formError: "Invalid opportunity ID.",
    };
  }

  const parsed = createOpportunitySchema.safeParse(
    readOpportunityInput(formData)
  );

  if (!parsed.success) {
    return {
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
      formError: null,
    };
  }

  let updatedId: string | null;
  try {
    updatedId = await updateOpportunity(user.id, id, parsed.data);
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
      formError:
        "This opportunity no longer exists or you do not have access to it.",
    };
  }

  revalidatePath("/");
  revalidatePath(`/opportunities/${updatedId}`);
  redirect(`/opportunities/${updatedId}`);
}

/**
 * Server Action that validates the target UUID, deletes the opportunity scoped
 * to the authenticated user, revalidates the dashboard and detail route, and
 * redirects to the dashboard.
 */
export async function deleteOpportunityAction(
  id: string,
  _prevState: DeleteOpportunityState,
  _formData: FormData
): Promise<DeleteOpportunityState> {
  void _formData;
  const user = await requireUser();

  if (!isUuid(id)) {
    return { error: "Invalid opportunity ID." };
  }

  let deletedId: string | null;
  try {
    deletedId = await deleteOpportunity(user.id, id);
  } catch (error) {
    console.error(
      "Failed to delete opportunity (code):",
      getDatabaseErrorCode(error)
    );
    return { error: "Could not delete the opportunity. Please try again." };
  }

  if (!deletedId) {
    return {
      error:
        "This opportunity no longer exists or you do not have access to it.",
    };
  }

  revalidatePath("/");
  revalidatePath(`/opportunities/${deletedId}`);
  redirect("/");
}
