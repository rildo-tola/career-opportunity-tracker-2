import { z } from "zod";
import { OPPORTUNITY_TYPES } from "@/lib/opportunity-params";
import {
  FREELANCE_STATUSES,
  INTERNSHIP_STATUSES,
  WORK_ARRANGEMENTS,
  type FreelanceStatus,
  type InternshipStatus,
  type OpportunityStatus,
  type OpportunityType,
  type WorkArrangement,
} from "@/types/opportunity";

const MAX_SHORT_TEXT = 200;
const MAX_LONG_TEXT = 5000;

/**
 * Maps each opportunity type to its valid statuses, matching the
 * `opportunities_status_by_type_check` constraint in `database/schema.sql`.
 */
export const STATUSES_BY_TYPE: Record<
  OpportunityType,
  readonly OpportunityStatus[]
> = {
  Internship: INTERNSHIP_STATUSES,
  Freelance: FREELANCE_STATUSES,
};

const ALL_VALID_STATUSES: readonly OpportunityStatus[] = Array.from(
  new Set<OpportunityStatus>([...INTERNSHIP_STATUSES, ...FREELANCE_STATUSES])
);

const TYPE_VALUES = OPPORTUNITY_TYPES as [OpportunityType, ...OpportunityType[]];
const STATUS_VALUES = ALL_VALID_STATUSES as [
  OpportunityStatus,
  ...OpportunityStatus[],
];
const WORK_ARRANGEMENT_VALUES = WORK_ARRANGEMENTS as [
  WorkArrangement,
  ...WorkArrangement[],
];

/**
 * Normalizes a required text field: trims whitespace and enforces 1..200 chars.
 */
const requiredText = (label: string) =>
  z
    .string()
    .trim()
    .min(1, `${label} is required.`)
    .max(MAX_SHORT_TEXT, `${label} must be ${MAX_SHORT_TEXT} characters or fewer.`);

/**
 * Normalizes an optional text field: trims whitespace, turns blank strings into
 * `null`, and enforces the maximum length.
 */
const optionalText = (label: string, maxLength: number) =>
  z
    .string()
    .trim()
    .max(maxLength, `${label} must be ${maxLength} characters or fewer.`)
    .transform((val) => (val === "" ? null : val));

/**
 * Optional work arrangement: blank becomes `null`, otherwise must match
 * `WORK_ARRANGEMENTS`.
 */
const optionalWorkArrangement = z
  .string()
  .trim()
  .transform((val) => (val === "" ? null : val))
  .refine(
    (val): val is WorkArrangement | null =>
      val === null || (WORK_ARRANGEMENT_VALUES as readonly string[]).includes(val),
    { message: "Please select a valid work arrangement." }
  );

/**
 * Optional email: blank becomes `null`, otherwise must be a valid email address
 * and at most 200 characters.
 */
const optionalEmail = z
  .string()
  .trim()
  .max(MAX_SHORT_TEXT, `Contact email must be ${MAX_SHORT_TEXT} characters or fewer.`)
  .transform((val) => (val === "" ? null : val))
  .refine(
    (val) => val === null || z.email().safeParse(val).success,
    { message: "Please enter a valid email address." }
  );

/**
 * Checks that a string is strictly `YYYY-MM-DD` and represents a real calendar
 * date (rejecting values like `2026-02-31` or `2026-13-01`).
 */
function isRealCalendarDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) {
    return false;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }

  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

/**
 * Optional deadline date: blank becomes `null`, otherwise must be a real
 * `YYYY-MM-DD` calendar date.
 */
const optionalDeadline = z
  .string()
  .trim()
  .transform((val) => (val === "" ? null : val))
  .refine((val) => val === null || isRealCalendarDate(val), {
    message: "Deadline must be a valid date (YYYY-MM-DD).",
  });

/**
 * Checks that a string is a valid URL using strictly `http:` or `https:`.
 */
function isHttpOrHttpsUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * Optional source URL: blank becomes `null`, otherwise must be an http/https
 * URL and at most 200 characters.
 */
const optionalSourceUrl = z
  .string()
  .trim()
  .max(MAX_SHORT_TEXT, `Source URL must be ${MAX_SHORT_TEXT} characters or fewer.`)
  .transform((val) => (val === "" ? null : val))
  .refine((val) => val === null || isHttpOrHttpsUrl(val), {
    message: "Source URL must start with http:// or https://.",
  });

/**
 * Client-safe Zod 4 validation schema for creating an opportunity.
 * Contains no database or server-only imports.
 */
export const createOpportunitySchema = z
  .object({
    type: z.enum(TYPE_VALUES, {
      message: "Please select a valid opportunity type.",
    }),
    organization_name: requiredText("Organization name"),
    title: requiredText("Title"),
    status: z.enum(STATUS_VALUES, {
      message: "Please select a valid status.",
    }),
    description: optionalText("Description", MAX_LONG_TEXT),
    location: optionalText("Location", MAX_SHORT_TEXT),
    work_arrangement: optionalWorkArrangement,
    source_url: optionalSourceUrl,
    contact_name: optionalText("Contact name", MAX_SHORT_TEXT),
    contact_email: optionalEmail,
    deadline: optionalDeadline,
    notes: optionalText("Notes", MAX_LONG_TEXT),
  })
  .superRefine((data, ctx) => {
    const allowed: readonly OpportunityStatus[] =
      data.type === "Internship"
        ? (INTERNSHIP_STATUSES as readonly InternshipStatus[])
        : (FREELANCE_STATUSES as readonly FreelanceStatus[]);

    if (!allowed.includes(data.status)) {
      ctx.addIssue({
        code: "custom",
        path: ["status"],
        message: `"${data.status}" is not a valid status for ${data.type} opportunities.`,
      });
    }
  });

export type CreateOpportunityInput = z.infer<typeof createOpportunitySchema>;
export type CreateOpportunityFieldName = keyof CreateOpportunityInput;
