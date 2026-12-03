## Description

Experimental component for the Live page promo experiment on article pages. When Top Stories contains a live page that is currently live, it renders a single promo linking to that live page. Otherwise it renders nothing. The promo is only shown on mobile breakpoints.

It is rendered in the canonical `Navigation` when the server-side Optimizely experiment `newswb_ws_contextual_live_promo` returns the `on` variation. It has its own `<Experiment>`, so its trackers are attributed to this experiment rather than to sticky navigation. The services and page types are set in the experiment registry, `src/app/components/Experiment/experiments.ts`.

All code for this experiment lives in this directory, so it can be removed by deleting the directory and its usages once the experiment ends.

## Props

| Name   | type           | Description                                                     |
| ------ | -------------- | --------------------------------------------------------------- |
| blocks | TopStoryItem[] | Array of Top Stories items, used to find an eligible live page. |

## How to use

```tsx
<Experiment name={LIVE_PAGE_PROMO_EXPERIMENT_NAME}>
  {variation =>
    variation === LIVE_PAGE_PROMO_EXPERIMENT_VARIANT && (
      <LivePagePromoExperiment blocks={blocks} />
    )
  }
</Experiment>
```
