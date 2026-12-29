import { describe, expect, it } from "vitest";
import { createOpportunitySchema } from "@/lib/opportunity-schema";

// Helper that builds a valid Internship payload so each test only changes one field.
function validInternship(overrides: Record<string, unknown> = {}) {
  return {
    type: "Internship",
    organization_name: "Acme Corp",
    title: "Software Engineering Intern",
    status: "Applied",
    description: "",
    location: "",
    work_arrangement: "",
    source_url: "",
    contact_name: "",
    contact_email: "",
    deadline: "",
    notes: "",
    ...overrides,
  };
}

// Helper that builds a valid Freelance payload.
function validFreelance(overrides: Record<string, unknown> = {}) {
  return {
    type: "Freelance",
    organization_name: "Northwind Studio",
    title: "Landing Page Redesign",
    status: "Proposal Sent",
    description: "Build a responsive marketing page.",
    location: "Remote",
    work_arrangement: "Remote",
    source_url: "https://example.com/brief",
    contact_name: "Alex Smith",
    contact_email: "alex@example.com",
    deadline: "2027-01-15",
    notes: "Follow up next week.",
    ...overrides,
  };
}

describe("createOpportunitySchema", () => {
  it("accepts a valid internship and turns blank optional fields into null", () => {
    const result = createOpportunitySchema.safeParse(validInternship());

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.organization_name).toBe("Acme Corp");
      expect(result.data.location).toBeNull();
      expect(result.data.work_arrangement).toBeNull();
      expect(result.data.source_url).toBeNull();
      expect(result.data.contact_email).toBeNull();
      expect(result.data.deadline).toBeNull();
    }
  });

  it("accepts a valid freelance opportunity with all fields filled in", () => {
    const result = createOpportunitySchema.safeParse(validFreelance());

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.type).toBe("Freelance");
      expect(result.data.status).toBe("Proposal Sent");
      expect(result.data.deadline).toBe("2027-01-15");
    }
  });

  it("rejects blank required fields", () => {
    const result = createOpportunitySchema.safeParse(
      validInternship({ organization_name: "   ", title: "" })
    );

    expect(result.success).toBe(false);
    if (!result.success) {
      const messages = result.error.issues.map((issue) => issue.path[0]);
      expect(messages).toContain("organization_name");
      expect(messages).toContain("title");
    }
  });

  it("rejects an internship status used on a freelance opportunity", () => {
    // "Interview" is only valid for Internship, not Freelance.
    const result = createOpportunitySchema.safeParse(
      validFreelance({ status: "Interview" })
    );

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].path).toEqual(["status"]);
      expect(result.error.issues[0].message).toContain("not a valid status");
    }
  });

  it("rejects a freelance status used on an internship opportunity", () => {
    // "Proposal Sent" is only valid for Freelance, not Internship.
    const result = createOpportunitySchema.safeParse(
      validInternship({ status: "Proposal Sent" })
    );

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].path).toEqual(["status"]);
    }
  });

  it("rejects unsafe source URLs, bad emails, invalid work arrangement, and fake dates", () => {
    const badUrl = createOpportunitySchema.safeParse(
      validInternship({ source_url: "javascript:alert(1)" })
    );
    const badEmail = createOpportunitySchema.safeParse(
      validInternship({ contact_email: "not-an-email" })
    );
    const badArrangement = createOpportunitySchema.safeParse(
      validInternship({ work_arrangement: "Mars" })
    );
    // February never has 31 days.
    const badDeadline = createOpportunitySchema.safeParse(
      validInternship({ deadline: "2026-02-31" })
    );

    expect(badUrl.success).toBe(false);
    expect(badEmail.success).toBe(false);
    expect(badArrangement.success).toBe(false);
    expect(badDeadline.success).toBe(false);
  });
});
