import { SAMPLE_OPPORTUNITIES } from "@/data/sample-opportunities";
import type {
  Opportunity,
  OpportunityStatus,
  OpportunityType,
  WorkArrangement,
} from "@/types/opportunity";
import {
  FREELANCE_STATUSES,
  INTERNSHIP_STATUSES,
  WORK_ARRANGEMENTS,
} from "@/types/opportunity";

export const OPPORTUNITIES_STORAGE_KEY =
  "career-opportunity-tracker-opportunities";

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isOpportunityType(value: unknown): value is OpportunityType {
  return value === "Internship" || value === "Freelance";
}

function isWorkArrangement(value: unknown): value is WorkArrangement {
  return (
    typeof value === "string" &&
    (WORK_ARRANGEMENTS as readonly string[]).includes(value)
  );
}

function isValidStatusForType(
  status: unknown,
  type: OpportunityType
): status is OpportunityStatus {
  if (typeof status !== "string") {
    return false;
  }
  const allowed: readonly string[] =
    type === "Internship" ? INTERNSHIP_STATUSES : FREELANCE_STATUSES;
  return allowed.includes(status);
}

/**
 * Validates that a parsed JSON item matches the expected Opportunity shape.
 */
export function isValidOpportunity(value: unknown): value is Opportunity {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const record = value as Record<string, unknown>;

  if (
    !isNonEmptyString(record.id) ||
    !isNonEmptyString(record.organizationName) ||
    !isNonEmptyString(record.title) ||
    typeof record.location !== "string" ||
    typeof record.updatedAtLabel !== "string"
  ) {
    return false;
  }

  if (!isOpportunityType(record.type)) {
    return false;
  }

  if (!isWorkArrangement(record.workArrangement)) {
    return false;
  }

  if (record.deadline !== null && typeof record.deadline !== "string") {
    return false;
  }

  if (!isValidStatusForType(record.status, record.type)) {
    return false;
  }

  return true;
}

/**
 * Loads saved opportunities from browser localStorage.
 * Returns:
 * - Opportunity[] (including [] if intentionally empty) when valid data exists
 * - null when no data is stored or stored data is malformed/invalid
 */
export function loadOpportunitiesFromStorage(): Opportunity[] | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(OPPORTUNITIES_STORAGE_KEY);
    if (raw === null) {
      return null;
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed) || !parsed.every(isValidOpportunity)) {
      return null;
    }

    return parsed;
  } catch {
    // Recover safely from malformed JSON or restricted storage access
    return null;
  }
}

/**
 * Persists the opportunity collection to browser localStorage.
 */
export function saveOpportunitiesToStorage(
  opportunities: Opportunity[]
): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.setItem(
      OPPORTUNITIES_STORAGE_KEY,
      JSON.stringify(opportunities)
    );
  } catch {
    // Ignore storage quota or private-browsing write errors gracefully
  }
}

// Cached snapshot in memory so useSyncExternalStore always receives a stable reference
let cachedOpportunities: Opportunity[] | null = null;
const listeners = new Set<() => void>();

function notifyListeners() {
  listeners.forEach((listener) => listener());
}

/**
 * Subscribes a React component to opportunity storage updates (including
 * cross-tab browser storage events).
 */
export function subscribeToOpportunities(listener: () => void): () => void {
  listeners.add(listener);

  function handleStorageEvent(event: StorageEvent) {
    if (event.key === OPPORTUNITIES_STORAGE_KEY) {
      cachedOpportunities = null;
      notifyListeners();
    }
  }

  if (typeof window !== "undefined") {
    window.addEventListener("storage", handleStorageEvent);
  }

  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", handleStorageEvent);
    }
  };
}

/**
 * Client snapshot for useSyncExternalStore.
 * Reads localStorage once and caches the result until mutated.
 */
export function getOpportunitiesSnapshot(): Opportunity[] {
  if (cachedOpportunities !== null) {
    return cachedOpportunities;
  }

  const stored = loadOpportunitiesFromStorage();
  cachedOpportunities = stored ?? SAMPLE_OPPORTUNITIES;
  return cachedOpportunities;
}

/**
 * Server/hydration snapshot for useSyncExternalStore.
 * Never touches localStorage so SSR and initial client render match.
 */
export function getOpportunitiesServerSnapshot(): Opportunity[] {
  return SAMPLE_OPPORTUNITIES;
}

/**
 * Immutably updates the opportunity collection and persists it to localStorage.
 */
export function updateOpportunitiesInStorage(
  updater: (previous: Opportunity[]) => Opportunity[]
): void {
  const current = getOpportunitiesSnapshot();
  const next = updater(current);
  cachedOpportunities = next;
  saveOpportunitiesToStorage(next);
  notifyListeners();
}
