## Description

Experimental component for the Live page promo experiment on article pages. The server-side experiment is enabled on Hausa, Persian, Russian, Swahili, Burmese, Gahuza and Somali article and live pages for tracking, but the promo is only rendered on article pages. It links to the first currently live, same-service live page in the article's Top Stories. Otherwise it renders nothing. The promo is only shown on mobile breakpoints.

It is the last item in the canonical navigation landmark, without an additional landmark, when the server-side Optimizely experiment `newswb_ws_contextual_live_promo` returns the `variant` variation (the baseline is `control`). `useShowLivePagePromoExperiment` decides this, and the services and page types are set in `ws-nextjs-app/utilities/experimentHeader/enabledExperimentsList.ts`.

The experiment activates on mobile articles only when the article's Top Stories contains a currently live page for the same service. Top Stories is included in the article response, so no additional homepage request is needed. A live page can activate tracking only after the visitor has been enrolled on an eligible article; the enrollment is stored locally against the Optimizely visitor ID. Media articles do not render a promo.

Existing Top Bar onward journeys remain unchanged in both groups, even when they link to the same live page as the experimental promo.

Enrolled live pages only activate tracking for a successful HTTP 200 response; missing or failed live pages do not count as content-page engagement. Live destination validation accepts the supported BBC test host (`www.test.bbc.com`) as well as existing BBC hosts, while still requiring a same-service live route. Keyboard focus uses inverted colours on dark UI and the default treatment on light UI.

The promo sends `live-promo-views` and `live-promo-clicks` to Optimizely using the shared tracking suffixes. Eligible onward journey clicks also send `oj_clicks` after enrollment. Each valid click counts, including consecutive clicks to the same destination; configure this metric as total conversions per visitor, not unique conversions.

The primary conversion, `live-link-click`, is sent in both Control and Variant when an enrolled visitor clicks a same-service live-page link from a canonical article during their activation visit. It covers shared click-tracked placements, including the promo and existing onward journeys, and article-body inline links. It is separate from the total `oj_clicks` metric and should be configured as unique conversions per visitor in Optimizely. Same-tab navigation waits for the conversion to flush. Production remains disabled by the experiment's existing guards.

Enrollment and engagement tracking are handled by the experiment hook, including when the promo is not shown. Engagement state is stored separately for this experiment and tied to the Optimizely visitor ID. The 2+ content pages event is limited to the activation visit; a return event is sent once for a subsequent tracked visit within seven days. A new tracked visit starts after more than 30 minutes of inactivity. Only pages with a dispatched live promo experiment decision update activity; other page views do not keep the visit active.

All code for this experiment lives in this directory, so it can be removed by deleting the directory and its usages once the experiment ends.

## Props

| Name     | type                  | Description                                                 |
| -------- | --------------------- | ----------------------------------------------------------- |
| livePage | LivePagePromo \| null | Eligible live page selected from the article's Top Stories. |

## How to use

```tsx
const showLivePagePromo = useShowLivePagePromoExperiment(livePage);

return showLivePagePromo && <LivePagePromoExperiment livePage={livePage} />;
```
