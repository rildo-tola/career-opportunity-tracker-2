import { beforeEach, describe, expect, it, vi } from "vitest";

// Mock Next.js's server-only guard so this module can be imported in Vitest (Node).
vi.mock("server-only", () => ({}));

// Keep track of every SQL tagged-template call so we can inspect the query and values.
const sqlCalls: Array<{ query: string; values: unknown[] }> = [];
let mockRows: unknown[] = [];

// Fake postgres.js `sql` tagged-template function.
const fakeSql = Object.assign(
  (strings: TemplateStringsArray, ...values: unknown[]) => {
    sqlCalls.push({ query: strings.join(" ? "), values });
    // Nested fragments like sql`AND type = ${type}` are passed back into outer queries.
    if (strings.length === 1 && strings[0] === "") {
      return "";
    }
    return Promise.resolve(mockRows);
  },
  {}
);

// Replace the real database helper with our fake `sql` function.
vi.mock("@/lib/db", () => ({
  getDb: () => fakeSql,
}));

// Import after mocks are registered.
import {
  deleteOpportunity,
  getOpportunitiesForUser,
  getOpportunityById,
  updateOpportunity,
} from "@/lib/opportunities";
import type { CreateOpportunityInput } from "@/lib/opportunity-schema";

const SIGNED_IN_USER_ID = "11111111-1111-4111-8111-111111111111";
const OPPORTUNITY_ID = "22222222-2222-4222-8222-222222222222";

const sampleInput: CreateOpportunityInput = {
  type: "Internship",
  organization_name: "Acme Corp",
  title: "Frontend Intern",
  status: "Applied",
  description: null,
  location: "Remote",
  work_arrangement: "Remote",
  source_url: null,
  contact_name: null,
  contact_email: null,
  deadline: null,
  notes: null,
};

beforeEach(() => {
  sqlCalls.length = 0;
  mockRows = [];
});

describe("opportunities data-access ownership scoping", () => {
  it("scopes getOpportunitiesForUser to the signed-in user id", async () => {
    await getOpportunitiesForUser(SIGNED_IN_USER_ID);

    const mainCall = sqlCalls[sqlCalls.length - 1];
    expect(mainCall.query).toContain("WHERE user_id =");
    expect(mainCall.values).toContain(SIGNED_IN_USER_ID);
  });

  it("scopes getOpportunityById to both record id and signed-in user id", async () => {
    await getOpportunityById(SIGNED_IN_USER_ID, OPPORTUNITY_ID);

    const mainCall = sqlCalls[sqlCalls.length - 1];
    expect(mainCall.query).toContain("WHERE id =");
    expect(mainCall.query).toContain("AND user_id =");
    expect(mainCall.values).toContain(OPPORTUNITY_ID);
    expect(mainCall.values).toContain(SIGNED_IN_USER_ID);
  });

  it("scopes updateOpportunity to both record id and signed-in user id", async () => {
    mockRows = [{ id: OPPORTUNITY_ID }];

    const updatedId = await updateOpportunity(
      SIGNED_IN_USER_ID,
      OPPORTUNITY_ID,
      sampleInput
    );

    const mainCall = sqlCalls[sqlCalls.length - 1];
    expect(updatedId).toBe(OPPORTUNITY_ID);
    expect(mainCall.query).toContain("UPDATE public.opportunities");
    expect(mainCall.query).toContain("WHERE id =");
    expect(mainCall.query).toContain("AND user_id =");
    expect(mainCall.values).toContain(OPPORTUNITY_ID);
    expect(mainCall.values).toContain(SIGNED_IN_USER_ID);
  });

  it("scopes deleteOpportunity to both record id and signed-in user id", async () => {
    mockRows = [{ id: OPPORTUNITY_ID }];

    const deletedId = await deleteOpportunity(
      SIGNED_IN_USER_ID,
      OPPORTUNITY_ID
    );

    const mainCall = sqlCalls[sqlCalls.length - 1];
    expect(deletedId).toBe(OPPORTUNITY_ID);
    expect(mainCall.query).toContain("DELETE FROM public.opportunities");
    expect(mainCall.query).toContain("WHERE id =");
    expect(mainCall.query).toContain("AND user_id =");
    expect(mainCall.values).toContain(OPPORTUNITY_ID);
    expect(mainCall.values).toContain(SIGNED_IN_USER_ID);
  });
});
