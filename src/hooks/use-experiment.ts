import { useCallback, useMemo, useRef, useEffect } from "react";

import {
  getVariant,
  trackConversion,
  trackExposure,
} from "@/lib/experiments";

export interface UseExperimentResult {
  /** The variant id assigned to the current visitor for this experiment. */
  variant: string;
  /** True when the assigned variant matches `variantId`. Handy for JSX guards. */
  is: (variantId: string) => boolean;
  /** Record a conversion/custom event scoped to this experiment. */
  track: (eventName: string, properties?: Record<string, unknown>) => void;
}

/**
 * Resolve and subscribe a component to an A/B experiment.
 *
 * The variant is resolved once per mount (assignment is sticky at the module
 * level anyway) and an exposure event is fired the first time the hook runs for
 * a given key, so dashboards can measure exposure vs. conversion.
 *
 * @example
 * const cta = useExperiment("signInCtaCopy");
 * return <Button onClick={() => cta.track("sign_in_click")}>
 *   {cta.is("getStarted") ? "Get Started" : "Sign In"}
 * </Button>;
 */
export function useExperiment(key: string): UseExperimentResult {
  const variant = useMemo(() => getVariant(key), [key]);
  const exposedRef = useRef<string | null>(null);

  useEffect(() => {
    if (exposedRef.current === key) return;
    exposedRef.current = key;
    trackExposure(key, variant);
  }, [key, variant]);

  const is = useCallback(
    (variantId: string) => variant === variantId,
    [variant],
  );

  const track = useCallback(
    (eventName: string, properties?: Record<string, unknown>) =>
      trackConversion(key, eventName, properties),
    [key],
  );

  return { variant, is, track };
}
