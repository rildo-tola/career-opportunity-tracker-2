import { describe, expect, it } from "vitest";
import { isUuid } from "@/lib/opportunity-params";

describe("isUuid", () => {
  it("accepts a valid UUID", () => {
    expect(isUuid("550e8400-e29b-41d4-a716-446655440000")).toBe(true);
  });

  it("rejects invalid record IDs", () => {
    expect(isUuid("")).toBe(false);
    expect(isUuid("abc")).toBe(false);
    expect(isUuid("12345")).toBe(false);
    expect(isUuid("550e8400-e29b-41d4-a716-44665544000")).toBe(false);
    expect(isUuid("1 OR 1=1")).toBe(false);
  });
});
