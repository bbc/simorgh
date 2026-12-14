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
- Candidates are a list. Each item reads the candidate name, party and vote percentage as text, so the bars carry no information that is only visual.
- The live dot and the arrow on the explainer toggle are decorative and hidden from screen readers with `aria-hidden`.
- The explainer toggle is a `button` with `type="button"` and `aria-expanded`.

## Data source

| Part           | Source                                                                                                      |
| -------------- | ----------------------------------------------------------------------------------------------------------- |
| Title          | `title`                                                                                                     |
| Candidate row  | `name`, `party.shortName`, vote `votesPercentage`                                                           |
| Bar            | Width relative to the leading candidate, `party.colour`                                                     |
| Others row     | Candidate with `isOthers: true`: grey bar, no party brackets, spread only shown from group 3                |
| Spread         | `spread` translation                                                                                        |
| States counted | `statesCounted` translation with `reporting.returned` / `reporting.total`                                   |
| LIVE button    | `live` translation                                                                                          |
| Results button | `CTA.text`, `CTA.link`                                                                                      |
| Last updated   | `lastUpdated` translation with `{{date}}` replaced by `lastUpdated` (Unix seconds or milliseconds) in GMT+1 |
| Subheader      | `resultsAwaiting` translation before counting starts, otherwise `results`                                   |
| Status message | `dataDisputed`, `dataNotAvailable` or `tieCondition` translation, in place of the subheader                 |
| Winner         | `winner` translation and the winning candidate's `name`                                                     |
| Explainer      | `explainer`, toggled by the `howItWorks` translation                                                        |

Each translation is read from the results data's `translations` first. These come from the per-service election config (`1606-nigeria-election/<service>/config.json`) and use the same keys and placeholders. If a key is missing, `null` or blank, the banner uses the service config's `electionResultsBanner` (`src/app/lib/config/services/<service>.ts`), then English. Text that changes between elections, `CTA.text` and `explainer`, comes with the results data. The explainer toggle only shows when `explainer` is sent. Other missing values show as `null`.

## Behaviour

`status` sets what the banner shows:

| Status               | Shows                                                                              |
| -------------------- | ---------------------------------------------------------------------------------- |
| `NOT_YET_STARTED`    | `resultsAwaiting` subheader, candidates at 0% without bars, no last updated        |
| `COUNTING`           | `results` subheader, bars, spread and states counted                               |
| `FINISHED`           | As counting, plus the winner when a candidate has `result.outcome`, without spread |
| `DATA_DISPUTED`      | Title, last updated and the `dataDisputed` message only                            |
| `DATA_NOT_AVAILABLE` | Title, last updated and the `dataNotAvailable` message only                        |
| `TIE_CONDITION`      | Title, last updated and the `tieCondition` message only                            |

simorgh-bff only sends `FINISHED` or `null` so far. When `status` is `null` or `COUNTING`, the banner shows `NOT_YET_STARTED` while no states have returned and every vote share is 0, and `COUNTING` otherwise.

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
