# A/B Testing

A lightweight, dependency-free experimentation harness lives in
[`src/lib/experiments.ts`](../src/lib/experiments.ts) with a React binding in
[`src/hooks/use-experiment.ts`](../src/hooks/use-experiment.ts).

## How it works

- **Deterministic, sticky assignment.** A stable anonymous visitor id is stored
  in `localStorage` and hashed (FNV-1a) together with the experiment key. A
  visitor always sees the same variant across reloads and sessions.
- **Weighted variants.** Each variant may declare a `weight`; traffic is split
  proportionally. Unweighted variants split evenly.
- **No network calls.** Exposure and conversion events are pushed to reporters
  registered via `addExperimentReporter`, so you forward them to your own
  analytics without this module taking a dependency.

## Defining an experiment

Add a definition to the `experiments` registry in `src/lib/experiments.ts`:

```ts
export const experiments = {
  signInCtaCopy: {
    key: "signInCtaCopy",
    variants: [
      { id: "control" },     // first entry is the control
      { id: "getStarted" },
    ],
    // enabled: false,       // dormant experiments always return control
  },
};
```

## Using it in a component

```tsx
import { useExperiment } from "@/hooks/use-experiment";

function SignInButton() {
  const cta = useExperiment("signInCtaCopy");
  return (
    <Button onClick={() => cta.track("sign_in_click")}>
      {cta.is("getStarted") ? "Get Started" : "Sign In"}
    </Button>
  );
}
```

The hook fires an `exposure` event on first mount and gives you `track()` for
conversions. See the live example in
[`src/pages/Index.tsx`](../src/pages/Index.tsx).

## Collecting events

```ts
import { addExperimentReporter } from "@/lib/experiments";

const unsubscribe = addExperimentReporter((event) => {
  // event: { type, experimentKey, variantId, visitorId, timestamp, properties }
  myAnalytics.track(event.type, event);
});
```

In development an event reporter logs to the console automatically (see
`src/main.tsx`).

## Forcing a variant (QA)

Append `?ab_<experimentKey>=<variantId>` to any URL to pin a variant. The choice
is persisted, so it survives client-side navigation:

```
/?ab_signInCtaCopy=getStarted
```
