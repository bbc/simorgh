## Description

Experimental component for the Live page promo experiment on article pages. The server-side experiment is enabled on Hausa, Persian, Russian, Swahili, Burmese, Gahuza and Somali article and live pages for tracking, but the promo is only rendered on article pages. It links to the first currently live TIPO page in the article's Top Stories. Otherwise it renders nothing. The promo is only shown on mobile breakpoints.

It is the last item in the canonical navigation landmark, without an additional landmark, when the server-side Optimizely experiment `newswb_ws_contextual_live_promo` returns the `variant` variation (the baseline is `control`). `useShowLivePagePromoExperiment` decides this, and the promo is rendered inside an `ExperimentProvider` so its trackers are attributed to this experiment rather than to sticky navigation. The services and page types are set in the experiment registry, `src/app/components/Experiment/experiments.ts`.

The experiment activates on mobile articles only when the article's Top Stories contains a currently live TIPO page. Top Stories is included in the article response, so no additional homepage request is needed. A live page can activate tracking only after the visitor has been enrolled on an eligible article; the enrollment is stored locally against the Optimizely visitor ID. Media articles do not render a promo.

When the experimental promo is shown, the Top Bar onward journeys block remains unchanged. This may leave the same live destination available in both the promo and Top Bar OJs, as specified by the experiment brief.

Enrolled live pages only activate tracking for a successful HTTP 200 response; missing or failed live pages do not count as content-page engagement. Live-link tracking recognises BBC live-page routes, including the supported test host (`www.test.bbc.com`). Keyboard focus uses inverted colours on dark UI and the default treatment on light UI.

The promo sends `live-promo-views` and `live-promo-clicks` to Optimizely using the shared tracking suffixes. Eligible onward journey clicks also send `oj_clicks` after enrollment. Each valid click counts, including consecutive clicks to the same destination; configure this metric as total conversions per visitor, not unique conversions.

The primary conversion, `live-page-landing`, is sent once in both Control and Variant when an enrolled visitor reaches a successful HTTP 200 Live page during their activation visit, after a dispatched experiment decision. Configure it as unique conversions per visitor in Optimizely. It confirms arrival, but does not prove which link or navigation brought the visitor there. A failed page, later visit or different visitor does not qualify.

The secondary `live-link-click` measures click intent, not arrival. It is sent when an enrolled visitor clicks a BBC live-page link from a canonical article during their activation visit, including the promo, existing onward journeys and article-body inline links. Configure it as unique conversions per visitor, separately from the total `oj_clicks` metric. Same-tab navigation waits for the conversion to flush.

Enrollment and landing tracking are handled by the experiment hook, including when the promo is not shown. The experiment's engagement state records whether a landing has been sent and is tied to the Optimizely visitor ID. After enrollment, successful Simorgh page views update visit activity and count distinct content pages during the activation visit, independently of experiment decisions. The `content-pages-2-plus` event is sent once when the count reaches two. A return event is sent once on any successful page within seven days when more than 30 minutes have elapsed since the previous tracked page view. This tracking does not activate the experiment on those pages. Storage failures are logged and prevent engagement and landing tracking.

In the Optimizely Development rule, `live-page-landing` is the primary unique-conversion metric and `live-link-click` remains secondary. Before production launch, confirm the production ruleset, targeting and metrics with the experimentation team. Actual event delivery and results attribution must be verified separately.

Experiment code can be removed by deleting this directory and its usages, including the return tracker in the Next.js app, once the experiment ends.

## Props

| Name     | type                  | Description                                                 |
| -------- | --------------------- | ----------------------------------------------------------- |
| livePage | LivePagePromo \| null | Eligible live page selected from the article's Top Stories. |

## How to use

```tsx
const showLivePagePromo = useShowLivePagePromoExperiment(livePage);

return (
  showLivePagePromo && (
    <ExperimentProvider
      experimentName={LIVE_PAGE_PROMO_EXPERIMENT_NAME}
      experimentVariant={LIVE_PAGE_PROMO_EXPERIMENT_VARIANT}
    >
      <LivePagePromoExperiment livePage={livePage} />
    </ExperimentProvider>
  )
);
```
