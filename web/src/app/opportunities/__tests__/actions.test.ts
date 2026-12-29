import { beforeEach, describe, expect, it, vi } from "vitest";

// Mock server-only so Server Actions can be imported in Node.
vi.mock("server-only", () => ({}));

// Mock Next.js cache and navigation helpers so actions do not try to run a real redirect.
const revalidatePathMock = vi.fn();
const redirectMock = vi.fn((url: string) => {
  throw new Error(`NEXT_REDIRECT:${url}`);
});

vi.mock("next/cache", () => ({
  revalidatePath: (path: string) => revalidatePathMock(path),
}));

vi.mock("next/navigation", () => ({
  redirect: (url: string) => redirectMock(url),
}));

// Mock requireUser to always return a fake signed-in user.
const SIGNED_IN_USER_ID = "11111111-1111-4111-8111-111111111111";
const FORGED_USER_ID = "99999999-9999-4999-8999-999999999999";
const OPPORTUNITY_ID = "22222222-2222-4222-8222-222222222222";

const requireUserMock = vi.fn(async () => ({
  id: SIGNED_IN_USER_ID,
  email: "owner@example.com",
  fullName: "Owner",
  authProviderId: "auth-owner-id",
}));

vi.mock("@/lib/current-user", () => ({
  requireUser: () => requireUserMock(),
}));

// Mock the database query functions so no real database connection is made.
const createOpportunityMock = vi.fn(
  async (_userId: string, _data: Record<string, unknown>) => OPPORTUNITY_ID
);
const updateOpportunityMock = vi.fn(
  async (_userId: string, _id: string, _data: Record<string, unknown>) =>
    OPPORTUNITY_ID
);
const deleteOpportunityMock = vi.fn(
  async (_userId: string, _id: string) => OPPORTUNITY_ID
);

vi.mock("@/lib/opportunities", () => ({
  createOpportunity: (userId: string, data: Record<string, unknown>) =>
    createOpportunityMock(userId, data),
  updateOpportunity: (
    userId: string,
    id: string,
    data: Record<string, unknown>
  ) => updateOpportunityMock(userId, id, data),
  deleteOpportunity: (userId: string, id: string) =>
    deleteOpportunityMock(userId, id),
}));

// Import actions after mocks are set up.
import {
  createOpportunityAction,
  deleteOpportunityAction,
  updateOpportunityAction,
} from "@/app/opportunities/actions";

// Helper to build FormData, including a forged user_id to prove it is ignored.
function buildFormData(extra: Record<string, string> = {}) {
  const formData = new FormData();
  formData.set("user_id", FORGED_USER_ID);
  formData.set("type", "Internship");
  formData.set("organization_name", "Acme Corp");
  formData.set("title", "Backend Intern");
  formData.set("status", "Saved");
  formData.set("description", "");
  formData.set("location", "");
  formData.set("work_arrangement", "");
  formData.set("source_url", "");
  formData.set("contact_name", "");
  formData.set("contact_email", "");
  formData.set("deadline", "");
  formData.set("notes", "");
  for (const [key, value] of Object.entries(extra)) {
    formData.set(key, value);
  }
  return formData;
}

const emptyCreateState = { fieldErrors: {}, formError: null };
const emptyDeleteState = { error: null };

beforeEach(() => {
  vi.clearAllMocks();
});

describe("opportunity server actions", () => {
  it("createOpportunityAction ignores a user_id sent in form data", async () => {
    await expect(
      createOpportunityAction(emptyCreateState, buildFormData())
    ).rejects.toThrow(`NEXT_REDIRECT:/opportunities/${OPPORTUNITY_ID}`);

    // The first argument must be the signed-in user's ID, never the forged one.
    expect(createOpportunityMock).toHaveBeenCalledTimes(1);
    const [calledUserId, calledData] = createOpportunityMock.mock.calls[0];
    expect(calledUserId).toBe(SIGNED_IN_USER_ID);
    expect(calledData).not.toHaveProperty("user_id");
  });

  it("updateOpportunityAction rejects invalid record ids without calling the database", async () => {
    const result = await updateOpportunityAction(
      "not-a-uuid",
      emptyCreateState,
      buildFormData()
    );

    expect(result.formError).toBe("Invalid opportunity ID.");
    expect(updateOpportunityMock).not.toHaveBeenCalled();
  });

  it("updateOpportunityAction ignores a user_id sent in form data", async () => {
    await expect(
      updateOpportunityAction(
        OPPORTUNITY_ID,
        emptyCreateState,
        buildFormData()
      )
    ).rejects.toThrow(`NEXT_REDIRECT:/opportunities/${OPPORTUNITY_ID}`);

    expect(updateOpportunityMock).toHaveBeenCalledTimes(1);
    const [calledUserId, calledRecordId, calledData] =
      updateOpportunityMock.mock.calls[0];
    expect(calledUserId).toBe(SIGNED_IN_USER_ID);
    expect(calledRecordId).toBe(OPPORTUNITY_ID);
    expect(calledData).not.toHaveProperty("user_id");
  });

  it("deleteOpportunityAction rejects invalid record ids without calling the database", async () => {
    const result = await deleteOpportunityAction(
      "bad-id",
      emptyDeleteState,
      new FormData()
    );

    expect(result.error).toBe("Invalid opportunity ID.");
    expect(deleteOpportunityMock).not.toHaveBeenCalled();
  });

  it("deleteOpportunityAction passes the signed-in user id to deleteOpportunity", async () => {
    const forgedFormData = new FormData();
    forgedFormData.set("user_id", FORGED_USER_ID);

    await expect(
      deleteOpportunityAction(OPPORTUNITY_ID, emptyDeleteState, forgedFormData)
    ).rejects.toThrow("NEXT_REDIRECT:/");

    expect(deleteOpportunityMock).toHaveBeenCalledWith(
      SIGNED_IN_USER_ID,
      OPPORTUNITY_ID
    );
  });
});
