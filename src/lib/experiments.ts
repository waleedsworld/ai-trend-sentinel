/**
 * Lightweight, dependency-free A/B testing harness.
 *
 * Assignment is deterministic and sticky: a stable anonymous visitor id is
 * hashed together with the experiment key, so a given visitor always lands in
 * the same variant (across reloads and sessions) as long as the experiment
 * definition is unchanged. Weighted variants are supported.
 *
 * Nothing here talks to a network. Exposure and conversion events are pushed
 * to any reporters registered via `addExperimentReporter`, letting a host app
 * forward them to its own analytics pipeline without this module taking on a
 * dependency.
 */

export interface Variant {
  /** Stable identifier used in code and analytics, e.g. "control" | "treatment". */
  id: string;
  /**
   * Relative weight for traffic allocation. Defaults to 1 when omitted, so an
   * experiment with two unweighted variants splits traffic evenly.
   */
  weight?: number;
}

export interface ExperimentDefinition {
  /** Unique, url-safe key. Used for assignment hashing and event payloads. */
  key: string;
  /** Ordered list of candidate variants. The first entry is treated as control. */
  variants: Variant[];
  /**
   * When false the experiment is dormant: every visitor is assigned the control
   * variant and no assignment is persisted. Defaults to true.
   */
  enabled?: boolean;
}

export interface ExperimentEvent {
  /** "exposure" when a variant is first read, or a custom conversion name. */
  type: string;
  experimentKey: string;
  variantId: string;
  visitorId: string;
  timestamp: number;
  properties?: Record<string, unknown>;
}

export type ExperimentReporter = (event: ExperimentEvent) => void;

const VISITOR_ID_KEY = "ab.visitor_id";
const ASSIGNMENT_PREFIX = "ab.assignment.";
const OVERRIDE_QUERY_PREFIX = "ab_";

/**
 * Central registry of experiments. Add definitions here to make them available
 * to `useExperiment` / `getVariant`. Keeping this in one place makes it easy to
 * audit what is currently being tested.
 */
export const experiments: Record<string, ExperimentDefinition> = {
  signInCtaCopy: {
    key: "signInCtaCopy",
    variants: [
      { id: "control" }, // "Sign In"
      { id: "getStarted" }, // "Get Started"
    ],
  },
};

const reporters = new Set<ExperimentReporter>();

/** Register a sink for exposure/conversion events. Returns an unsubscribe fn. */
export function addExperimentReporter(reporter: ExperimentReporter): () => void {
  reporters.add(reporter);
  return () => {
    reporters.delete(reporter);
  };
}

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof localStorage !== "undefined";
}

function readStorage(key: string): string | null {
  if (!isBrowser()) return null;
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string): void {
  if (!isBrowser()) return;
  try {
    localStorage.setItem(key, value);
  } catch {
    /* storage may be full or disabled; assignment simply won't persist. */
  }
}

/** FNV-1a 32-bit hash → deterministic, well-distributed, and tiny. */
function hash32(input: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  // Coerce to an unsigned 32-bit integer.
  return h >>> 0;
}

function generateId(): string {
  const cryptoObj =
    typeof globalThis !== "undefined" ? globalThis.crypto : undefined;
  if (cryptoObj && typeof cryptoObj.randomUUID === "function") {
    return cryptoObj.randomUUID();
  }
  // Fallback for environments without crypto.randomUUID.
  return `v-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/** Stable anonymous visitor id, created lazily and cached in localStorage. */
export function getVisitorId(): string {
  const existing = readStorage(VISITOR_ID_KEY);
  if (existing) return existing;
  const id = generateId();
  writeStorage(VISITOR_ID_KEY, id);
  return id;
}

/** Read a QA override for an experiment from the current URL query string. */
function readOverride(key: string): string | null {
  if (!isBrowser()) return null;
  try {
    const params = new URLSearchParams(window.location.search);
    return params.get(`${OVERRIDE_QUERY_PREFIX}${key}`);
  } catch {
    return null;
  }
}

/** Pick a variant by weighted bucketing of the hashed (visitorId + key). */
function pickWeighted(
  definition: ExperimentDefinition,
  visitorId: string,
): Variant {
  const variants = definition.variants;
  const totalWeight = variants.reduce(
    (sum, v) => sum + (v.weight ?? 1),
    0,
  );
  if (totalWeight <= 0) return variants[0];

  // Map the hash to a float in [0, totalWeight).
  const bucket = (hash32(`${definition.key}:${visitorId}`) / 0xffffffff) * totalWeight;
  let cursor = 0;
  for (const variant of variants) {
    cursor += variant.weight ?? 1;
    if (bucket < cursor) return variant;
  }
  return variants[variants.length - 1];
}

/**
 * Resolve the variant id for an experiment for the current visitor. Assignment
 * is sticky per visitor and stored in localStorage. Unknown or disabled
 * experiments resolve to "control". A `?ab_<key>=<variantId>` query parameter
 * forces (and persists) a variant for QA.
 */
export function getVariant(key: string): string {
  const definition = experiments[key];
  if (!definition) return "control";

  const variantIds = definition.variants.map((v) => v.id);
  const controlId = variantIds[0] ?? "control";

  // QA override wins and is persisted so it survives navigation.
  const override = readOverride(key);
  if (override && variantIds.includes(override)) {
    writeStorage(`${ASSIGNMENT_PREFIX}${key}`, override);
    return override;
  }

  if (definition.enabled === false) return controlId;

  // Reuse a prior sticky assignment when it is still a valid variant.
  const stored = readStorage(`${ASSIGNMENT_PREFIX}${key}`);
  if (stored && variantIds.includes(stored)) return stored;

  const assigned = pickWeighted(definition, getVisitorId()).id;
  writeStorage(`${ASSIGNMENT_PREFIX}${key}`, assigned);
  return assigned;
}

function emit(event: ExperimentEvent): void {
  reporters.forEach((reporter) => {
    try {
      reporter(event);
    } catch {
      /* a misbehaving reporter must not break the app. */
    }
  });
}

/** Record that the visitor was exposed to a variant (fires once per mount). */
export function trackExposure(key: string, variantId: string): void {
  emit({
    type: "exposure",
    experimentKey: key,
    variantId,
    visitorId: getVisitorId(),
    timestamp: Date.now(),
  });
}

/**
 * Record a conversion (or any custom event) tied to an experiment. The current
 * variant is resolved automatically so callers only supply the event name.
 */
export function trackConversion(
  key: string,
  eventName: string,
  properties?: Record<string, unknown>,
): void {
  emit({
    type: eventName,
    experimentKey: key,
    variantId: getVariant(key),
    visitorId: getVisitorId(),
    timestamp: Date.now(),
    properties,
  });
}
