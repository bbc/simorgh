## Optimizely Page Metrics

`OptimizelyPageMetrics` is a React component that conditionally tracks metrics such as page views, scroll depth, and page completion.

This component ensures that tracking is only enabled for users who are part of specific Optimizely experiments, and only on supported page types.

Topic-page tracking is rendered only on the Hindi Editorial Picks topic. The caller checks the service and topic ID so a previously activated experiment cannot enable tracking on unrelated topic pages.

The `OptimizelyPageMetric` component:

- Accesses the `Optimizely` client.
- Uses `RequestContext` to determine the current page type (that the `OptimizelyPageMetrics` component is rendered on).
- Finds experiments whose `pageTypesForMetrics` include the current page type in the [experiment registry](../Experiment/experiments.ts).
- If there are enabled experiments and once Optimizely is ready:
  - Gets all Optimizely experiment decisions
  - For each enabled experiment, loop through Optimizely decisions and check if a user is in any variation.
  - If a user is in a variation, then send Optimizely page metrics and render the page metric components. (Note, it doesn't matter which experiment or variation the user is in, since Optimizely is aware of this based on UserID)
  - If a user is not in a variation, then we return null. Optimizely will not track any metrics.

## Props

| Name              | type    | default | Description                         |
| ----------------- | ------- | ------- | ----------------------------------- |
| trackPageDepth    | boolean | false   | Enables tracking of scroll depth.   |
| trackPageComplete | boolean | false   | Enables tracking of page completes. |

> Page view (`page-views`) and visit (`visit`) events are not controlled by this component. They are tracked from the Optimizely `DECISION` notification listener in [`AppOptimizelyProvider`](../../contexts/AppOptimizelyProvider/index.tsx). See [Page views per visit ratio metric](#page-views-per-visit-ratio-metric) below.

## Choosing page types

Page metrics are collected on the page types listed in an experiment's `pageTypesForMetrics` in the [experiment registry](../Experiment/experiments.ts). Leave it out to collect none.

For example, an experiment running on article and home pages that wants page metrics on both:

```ts
import { ARTICLE_PAGE, HOME_PAGE } from '#app/routes/utils/pageTypes';

export const EXPERIMENTS = {
  // ...
  newswb_ws_promo_test: {
    variations: ['control', 'variant_1', 'variant_2'],
    type: 'client',
    pageTypesForMetrics: [ARTICLE_PAGE, HOME_PAGE],
  },
} as const satisfies Record<string, ExperimentConfig>;
```

## How to use

You can use once on a page

```tsx
{
  <OptimizelyPageMetrics trackPageComplete trackPageDepth />;
}
```

Or multiple times to invoke different page metrics in different sections of the page

```tsx
{
  <main>
    {/* Track page completes but only within the main section of the page */}
    <OptimizelyPageMetrics trackPageComplete />
  </main>;
  {
    /* Track scroll depth outside the main section of the page */
  }
  <OptimizelyPageMetrics trackPageDepth />;
}
```

## Page views per visit ratio metric

The page views per visit ratio metric is built from two Optimizely events:

- numerator: `page-views`
- denominator: `visit`

Both events are tracked from the `DECISION` notification listener in [`AppOptimizelyProvider`](../../contexts/AppOptimizelyProvider/index.tsx), not from this component. Tracking them from the listener ensures the visit (denominator) is always sent before the page view (numerator) on the same page load, so the page view falls inside Optimizely's 48 hour attribution window for the denominator. Tracking from the listener also guarantees the events fire for every activated experiment, independent of this component's render lifecycle.

Events are de-duplicated per navigation: while the current URL (pathname + query string) is unchanged, multiple `DECISION` notifications will only emit `page-views` (and `visit`) once; navigating to a different URL and later returning may emit `page-views` again, and `visit` will only emit when the 30-minute inactivity window has elapsed.

For interpretation, add the numerator and denominator events as separate metrics alongside the ratio metric in Optimizely.
