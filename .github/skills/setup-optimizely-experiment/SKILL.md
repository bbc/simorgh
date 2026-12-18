---
name: setup-optimizely-experiment
description: Set up or change a Simorgh Optimizely experiment. Use for experiment eligibility, variations, service and page targeting, implementation, review and teardown.
---

# Set Up an Optimizely Experiment

Use this workflow for temporary experiments as well as changes to existing
experiments. Use the linked [metrics skill](../validate-optimizely-experiment-metrics/SKILL.md)
for event design, Optimizely configuration and verification.

## 1. Agree the experiment contract

Before writing code, establish the participating services and variants, page
types, device and content eligibility, activation point, control and treatment,
production enablement, and the intended duration and teardown. Check the brief
and ask the experiment owner when these are unclear. Separate:

- Assignment by Optimizely, activation/impression, and the UI shown afterwards.
- Who should be activated in control **and** treatment, and who should not be.
- A click on a source page from a successful arrival on a destination page.
- Metrics required by the brief from optional or speculative instrumentation.

Decide client-side versus server-side based on the experiment and page, including
flicker, rendering, cache, first-visit and targeting implications. Do not rely on
the handbook's older code examples without checking the current implementation.
For server-side experiments use the same flag and rule key: the routing layer
provides a rule key, while the client activation also needs the flag key. Check
the desired `newswb_ws_...` key with the experiment owner.

## 2. Look for existing data and behaviour first

Trace the current page data, component and its consumers before adding requests,
wrappers or helpers. Prefer existing typed data and predicates when they meet
the brief. For example, article Top Stories are already available on the article
response; the live-promo experiment did not need a separate homepage request.
If new data really is necessary, agree its failure behaviour and latency budget;
do not block an otherwise healthy page on an unbounded optional request.

Search for existing components, tracking and viewport helpers. In particular:

- `src/app/hooks/useOptimizelyVariation/` provides `ExperimentType` and the
  client- and server-side variation paths.
- `src/app/contexts/AppOptimizelyProvider/` provides the app-wide SDK provider,
  visitor attributes and the existing mobile helper. Check breakpoint semantics
  and whether the caller needs to respond to viewport changes.
- `src/app/components/OptimizelyPageMetrics/` and the shared view/click trackers
  provide existing measurement. See the metrics skill before extending them.

Follow actual upstream data contracts and current production use, not a stale
fixture or hypothetical legacy shape. The live-promo review established that
the relevant live pages were TIPO, so adding CPS support and defensive URL and
headline checks was unnecessary for that experiment. This is not a blanket rule
to omit validation: check the contract and the new experiment's requirements.
Use representative fixtures, including analytics metadata when testing tracking;
do not infer production content requirements from an unrepresentative fixture.

## 3. Implement the smallest scoped change

- The provider is already mounted in `ws-nextjs-app/pages/_app.page.tsx`; do not
  add the retired `withOptimizelyProvider` pattern.
- Register every experiment in `src/app/components/Experiment/experiments.ts`
  with its variations and `type`. For server-side experiments, also list the
  actual services and request page types the `mvt-*` header is forwarded for.
  Trace request headers, page-type determination and `Vary` handling; request
  page type may differ from the final rendered page type. Gate actual activation
  at the correct eligibility point, not just UI visibility.
- Keep temporary experiment-specific code, state and listeners together and
  easy to remove. Do not put one experiment's enrollment or engagement logic
  into the shared provider. Avoid shared API extensions or new abstractions when
  the existing contract already works.
- Optimizely provides assignment and event attribution; do not assume custom
  enrollment storage or visit state is needed. First verify the SDK and
  configured metric behaviour with the experimentation team. If the brief
  requires distinguishing previously exposed visitors on a later page,
  demonstrate why the existing decision/attribution mechanisms are insufficient.
  Reuse an existing state record rather than storing the same visitor enrollment
  twice. If persistent state is necessary, define its identity, lifetime, reset
  and storage-failure behaviour, and remove it during teardown.
- Preserve existing journeys, tracking, keyboard access, focus contrast and
  native modified-click behaviour. A general shared-tracker fix is not
  automatically part of the experiment: discuss and separate unrelated fixes.
  Do not remove a change that is actually necessary for the new behaviour.
- When simplifying or replacing an approach, remove its unused fetch plumbing,
  provider changes, fixtures, tests and documentation; check the complete diff.

## 4. Validate and prepare teardown

The review of #14763 asked not to add experiment-specific unit tests merely
because they are easy to generate: temporary tests also need removing. For
temporary experiment-only logic, agree the testing exception with the team
where component standards or risk require it; do not blanket-delete coverage.
Retain or add focused tests for changed reusable/shared logic and any tests
explicitly required by the task. Avoid unnecessary experiment-only stories.

Manually verify both groups and the non-eligible cases across relevant services,
page types and devices, including no content, failed destination pages, repeated
navigation, keyboard focus and modified clicks where applicable. Verify the
production guard and page performance. Follow the metrics skill for network and
dashboard verification; a mock or intercepted event is not proof of delivery.

Document actual setup and results, including what was not verified. Keep a
concise removal checklist covering the component, experiment configuration,
tracking, temporary data and any experiment-specific state or listeners. Do not
remove shared helpers or existing journeys when the experiment ends.
