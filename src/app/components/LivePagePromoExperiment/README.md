## Description

Experimental component for the Live page promo experiment on article pages. The server-side experiment is enabled on article and live pages for tracking, but the promo is only rendered on article pages. When Top Stories contains a live page that is currently live, it renders a single promo linking to that live page. Otherwise it renders nothing. The promo is only shown on mobile breakpoints.

It is rendered in the canonical `Navigation` when the server-side Optimizely experiment `newswb_ws_contextual_live_promo` returns the `variant` variation (the baseline is `control`). `useShowLivePagePromoExperiment` decides this, and the services and page types are set in `ws-nextjs-app/utilities/experimentHeader/enabledExperimentsList.ts`.

The experiment activates on mobile articles only when Top Stories contains a currently live page for the same service. A live page can activate tracking only after the visitor has been enrolled on an eligible article; the enrollment is stored locally against the Optimizely visitor ID.

Existing Top Bar onward journeys remain unchanged in both groups, even when they link to the same live page as the experimental promo.

The promo sends `live-promo-view` and `live-promo-click` to Optimizely. Eligible onward journey clicks also send `oj_clicks` after enrollment.

All code for this experiment lives in this directory, so it can be removed by deleting the directory and its usages once the experiment ends.

## Props

| Name   | type           | Description                                                     |
| ------ | -------------- | --------------------------------------------------------------- |
| blocks | TopStoryItem[] | Array of Top Stories items, used to find an eligible live page. |

## How to use

```tsx
const showLivePagePromo = useShowLivePagePromoExperiment();

return showLivePagePromo && <LivePagePromoExperiment blocks={blocks} />;
```
