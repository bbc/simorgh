## Description

The `ArticleElectionResults` component is the election results banner shown above the article grid. It renders the election data simorgh-bff returns as `secondaryData.electionBanner`, which `ArticlePage` passes in as `pageData.electionBanner`. When there is no election data, `ArticlePage` shows the existing iframe `ElectionBanner` instead.

## Props

| Argument  | Type                  | Required | Default     | Example                      |
| --------- | --------------------- | -------- | ----------- | ---------------------------- |
| results   | `ElectionResults`     | Yes      | -           | `pageData.electionBanner`    |
| aboutTags | `Tag[]`               | No       | -           | `metadata.tags.about`        |
| taggings  | `MetadataTaggings`    | No       | -           | `metadata.passport.taggings` |
| variant   | `'article' \| 'live'` | No       | `'article'` | `'live'`                     |

The `ElectionResults` data type is in `src/app/models/types/elections.ts`.

## Usage

```tsx
<ArticleElectionResults
  results={pageData.electionBanner}
  aboutTags={aboutTags}
  taggings={taggings}
/>
```

The layout uses logical CSS properties, so it flips for right-to-left services without extra props:

```tsx
<ServiceContextProvider service="arabic">
  <ArticleElectionResults results={pageData.electionBanner} />
</ServiceContextProvider>
```

### When to use this component

On article pages, when simorgh-bff returns election data for the service.

### When not to use this component

On other page types, or to show the iframe-based banner. Use `ElectionBanner` for that.

### Accessibility notes

- The title is a level 2 heading.
- Candidates are a list. Each item has one visually hidden sentence, e.g. "Amina Example (APX), Winner, Votes: 34%, Spread: 18/36". The visual name, bar, percentage and spread are `aria-hidden`, so screen readers don't read the fragments twice. "Winner" is only added for the declared winner, and spread is left out of final results, as on screen.
- The live dot and the arrow on the explainer toggle are decorative and hidden from screen readers with `aria-hidden`.
- The explainer toggle is a `button` with `type="button"` and `aria-expanded`.

## Data source

| Part           | Source                                                                                                       |
| -------------- | ------------------------------------------------------------------------------------------------------------ |
| Title          | `title`                                                                                                      |
| Candidate row  | `name`, `party.shortName`, vote `votesPercentage`                                                            |
| Bar            | Width relative to the leading candidate, `party.colour`                                                      |
| Others row     | Candidate with `isOthers: true`: grey bar, no party brackets, spread only shown from group 3                 |
| Spread         | `spread` translation                                                                                         |
| States counted | `statesCounted` translation with `reporting.returned` / `reporting.total`                                    |
| LIVE button    | `liveResults` translation, then `live`, then "LIVE results"; link from config `translations.liveResultsLink` |
| Results button | `CTA.text`, `CTA.link`                                                                                       |
| Last updated   | `lastUpdated` translation with `{{date}}` replaced by `lastUpdated` (Unix seconds or milliseconds) in GMT+1  |
| Subheader      | `resultsAwaiting` before counting starts, `tieCondition` for a tie, otherwise `results`                      |
| Status message | `dataDisputed` or `dataNotAvailable` translation, in place of the subheader and results                      |
| Winner         | `winner` translation and the winning candidate's `name`                                                      |
| Screen reader  | Optional `votes` label (English fallback "Votes") and the `spread` label                                     |
| Explainer      | `explainer`, toggled by the `howItWorks` translation                                                         |

Each translation is read from the results data's `translations` first. These come from the per-service election config (`1606-nigeria-election/<service>/config.json`) and use the same keys and placeholders. If a key is missing, `null` or blank, the banner uses the service config's `electionResultsBanner` (`src/app/lib/config/services/<service>.ts`), then English. Text that changes between elections, `CTA.text` and `explainer`, comes with the results data. The explainer toggle only shows when `explainer` is sent. The LIVE button only shows when config `translations.liveResultsLink` is a non-blank URL, and the results button only when `CTA.link` is. Other missing values show as `null`. Amharic and Tigrinya have no `votes` translation yet, so they fall back to "Votes".

## Behaviour

`status` sets what the banner shows:

| Status               | Shows                                                                              |
| -------------------- | ---------------------------------------------------------------------------------- |
| `NOT_YET_STARTED`    | `resultsAwaiting` subheader, candidates at 0% without bars, no last updated        |
| `COUNTING`           | `results` subheader, bars, spread and states counted                               |
| `FINISHED`           | As counting, plus the winner when a candidate has `result.outcome`, without spread |
| `DATA_DISPUTED`      | Title, last updated and the `dataDisputed` message only                            |
| `DATA_NOT_AVAILABLE` | Title, last updated and the `dataNotAvailable` message only                        |
| `TIE_CONDITION`      | As counting, with the `tieCondition` text as the subheader and no winner           |

simorgh-bff only sends `FINISHED` or `null` so far. When `status` is `null` or `COUNTING`, the banner shows `NOT_YET_STARTED` while no states have returned and every vote share is 0, and `COUNTING` otherwise.

If the two candidates with the most votes (`totalVotes`, not counting the Others row) have the same number of votes, above 0, the banner shows `TIE_CONDITION` even when `status` is `null`, `COUNTING` or `FINISHED`. A sent `DATA_DISPUTED`, `DATA_NOT_AVAILABLE` or `NOT_YET_STARTED` status still takes priority.

The `live` variant is used by the live page `LiveElectionBanner`. It shows a LIVE label above the title, drops the LIVE and results links, centres the explainer toggle and draws the background edge to edge. `LiveElectionBanner` uses it when the live page data has `electionResults`; otherwise it falls back to the iframe `ElectionBanner`.

Not done yet:

- **Spread:** shows `reporting.returned/total` as a placeholder. simorgh-bff always sends `achievedAreas: null` for now.
- **LIVE updates:** uses `CTA.link` until there is a live page link.

The service config will need:

```ts
electionResults: {
  thingIds: ['<election topic thingId>'],
  liveLink: 'https://www.bbc.com/hausa/live/<id>', // optional
},
```

## Storybook

`Pages/Article Page/ArticleElectionResults`, with Default (Hausa) and RightToLeft (Arabic) stories using `fixtures.ts`.

## Testing

```bash
yarn jest src/app/pages/ArticlePage/ArticleElectionResults
```
