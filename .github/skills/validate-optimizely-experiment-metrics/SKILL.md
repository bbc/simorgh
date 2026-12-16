---
name: validate-optimizely-experiment-metrics
description: Design, configure or verify Simorgh Optimizely experiment events and metrics. Use when implementing or reviewing experiment tracking, dashboard metrics or analytics validation.
---

# Validate Optimizely Experiment Metrics

Use with [setup-optimizely-experiment](../setup-optimizely-experiment/SKILL.md)
when setting up an experiment. Start from the agreed experiment brief, not
assumptions about what should be tracked.

## 1. Define the measurement contract

For each primary and secondary metric, record its exact event **key**, trigger,
eligible cohort and page, control/treatment expectations, attribution window,
unit and whether Optimizely should count unique or total conversions. Confirm
whether it measures click intent or successful arrival. Agree visit, return and
content-page definitions with the experiment owner before implementing custom
tracking. Include negative cases, including non-eligible users and failed pages.

Check existing Optimizely events and metrics and reuse them when their semantics
match. Confirm the flag, rule, variations, audience, environment, event keys,
metric aggregation and any exclusion group in the actual dashboard with the
experimentation team. Do not assume a metric's display name is its event key,
or that a key in code is registered or connected to the experiment. Never
change dashboard configuration without authorization; record unverified items.
For example, an onward-journey metric may require total conversions while a
primary click-intent metric counts unique conversions; verify the brief rather
than imposing either aggregation on all metrics.

## 2. Trace the existing tracking path

- The shared `useViewTracker` and click tracking use
  `optimizelyComponentName || componentName`, then append **`-views`** or
  **`-clicks`** respectively. Check the current implementation in
  `src/app/lib/analyticsUtils/dispatchTrackingRequests/index.ts` and
  `src/app/hooks/useClickTrackerHandler/index.jsx`.
- Example: `optimizelyComponentName: 'live-promo'` produces
  `live-promo-views` and `live-promo-clicks`, **not** `live-promo-view` and
  `live-promo-click`. Ensure code, dashboard keys, PR instructions and evidence
  all match. Do not add explicit per-event override fields when the existing
  component-name override and shared suffixes already meet the requirement.
- Supply `sendOptimizelyEvents` and the appropriate experiment metadata through
  existing tracking data. Check tracking toggles, required Piano/Reverb
  metadata and viewability conditions: a rendered component is not necessarily
  a tracked view. Optimizely events and Piano/Reverb events are separate.
- `AppOptimizelyProvider` currently handles decision-driven `page-views`,
  `visit` and signed-in page views. `OptimizelyPageMetrics` handles optional
  page completion and scroll depth, gated by each experiment's
  `pageTypesForMetrics` in `src/app/components/Experiment/experiments.ts`.
  Inspect both before adding duplicate page events. Its current props are
  `trackPageComplete` and `trackPageDepth`, not `trackPageView`. For a page-views
  per visit ratio, verify the existing visit-before-page-view ordering and
  attribution window rather than implementing a separate denominator.
- For onward journeys, inspect the existing component and experiment allowlists
  in `useClickTrackerHandler` and the actual `eventTrackingData` at the click
  site. Adding an experiment to an allowlist is preferable when sufficient,
  but does not by itself attach that experiment to every component. Check the
  requested metric's scope before introducing more conditions or state.

Do not assume event names alone isolate concurrent experiments. Check which
users activate, which events are shared, and how the dashboard attributes
them. Keep any necessary experiment-only logic local; do not duplicate
enrollment or build a parallel visit tracker without proving it is required.

## 3. Verify end to end

Use representative data and a real eligible service/page. Check that fixture
analytics metadata and tracking toggles are present before diagnosing missing
component events. Force or allowlist both variations using the supported
environment's mechanism; server-side header injection exercises the Simorgh
header path but does not by itself prove upstream routing or real bucketing.
The app provider is disabled in Cypress and Storybook; account for this when
choosing a test environment.

For each agreed event, inspect browser network payloads for the exact key,
decision/variation and timing. Check control and treatment, activation only on
eligible pages, no unintended events, viewability, repeat clicks, navigation
and any required attribution across pages or visits. Verify Piano/Reverb
separately, including the experiment attribution where required. Preserve native
navigation for modified clicks and verify that analytics flushing does not
break navigation.

Check real Development delivery and the configured Optimizely results when
available. An SDK mock, browser interception, locally generated payload or
forced header proves neither backend receipt nor dashboard attribution. Record
the exact environment, steps, observed keys and results; explicitly state when
delivery, aggregation, return windows or production remain unverified. Keep PR
testing instructions and metric tables aligned with the final code and dashboard.
