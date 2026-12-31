## Description

The `ArticleElectionResults` component is the election results banner shown above the article grid. It renders the election data simorgh-bff returns as `secondaryData.electionBanner`, which `ArticlePage` passes in as `pageData.electionBanner`. When there is no election data, `ArticlePage` shows the existing iframe `ElectionBanner` instead.

## Props

| Argument | Type                             | Required | Default     | Example                   |
| -------- | -------------------------------- | -------- | ----------- | ------------------------- |
| results  | `ElectionResults \| null`        | Yes      | -           | `pageData.electionBanner` |
| variant  | `'article' \| 'live' \| 'topic'` | No       | `'article'` | `'live'`                  |
| showCtas | `boolean`                        | No       | `true`      | `false`                   |

The `ElectionResults` data type is in `src/app/models/types/elections.ts`.

`showCtas={false}` hides the LIVE and results links. The explainer toggle still shows. `ArticlePage` passes `false`; the homepage keeps the links.

## Usage

```tsx
<ArticleElectionResults results={pageData.electionBanner} showCtas={false} />
```

The layout uses logical CSS properties, so it flips for right-to-left services without extra props:

```tsx
<ServiceContextProvider service="arabic">
  <ArticleElectionResults results={pageData.electionBanner} />
</ServiceContextProvider>
```

On the homepage, `HomePageElectionBanner` renders this component, with the links, when the `electionBanner` toggle is on and `pageData.electionBanner` is set. Otherwise it keeps the Associated Press iframe. simorgh-bff doesn't send homepage election data yet, so `handleHomepageRoute` uses `fixtures.ts` when running locally (`SIMORGH_APP_ENV=local`), for example on http://localhost:7081/hausa. Homepage data from simorgh-bff replaces the fixture, and test and live get no fixture.

On topic pages, `TopicPageElectionBanner` renders this component with `variant="topic"` when the toggle is on and `pageData.electionBanner` is set; otherwise it keeps the curation-matched iframe. The topic route uses the same local-only fallback (`getElectionBanner`), for example on http://localhost:7081/pidgin/topics/c95y35941vrt.

### When to use this component

On article, live and home pages, when there is election data for the service.

### When not to use this component

On other page types, or to show the iframe-based banner. Use `ElectionBanner` for that.

### Accessibility notes

- The banner is a `section` labelled by its title (`aria-labelledby` with a `useId` id), so screen readers list it as a region named after the election.
- The title is a level 2 heading.
- Candidates are a list. Each item has one visually hidden sentence, e.g. "Amina Example (APX), Votes: 34%, Spread 35/36". The visual name, bar, percentage and spread are `aria-hidden`, so screen readers don't read the fragments twice. "Winner" is only added for the declared winner, and spread is left out of final results, as on screen.
- The live dot and the arrow on the explainer toggle are decorative and hidden from screen readers with `aria-hidden`.
- In "last updated", the time and the Latin text after it (e.g. "2:30 PM GMT") are wrapped in `<bdi dir="ltr">`, so right-to-left services read the label, colon, space, then the time in order. A template with no date placeholder is shown exactly as written.
- The explainer toggle is a `button` with `type="button"` and `aria-expanded`.
- While the explainer is collapsed, its text is also in visually hidden text before the candidate list, so screen readers hear the winning rule with the results. Once expanded, the hidden copy is removed and only the visible detail is read, so it isn't announced twice.
- AMP has no JavaScript for the toggle, so there the explainer is always expanded under a "How this election works" heading, with no button and no hidden copy.

## Data source

| Part           | Source                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Title          | `title`                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Candidate row  | `name`, `party.shortName`, vote `votesPercentage`                                                                                                                                                                                                                                                                                                                                                                                                          |
| Bar            | Width relative to the leading candidate, `party.colour`                                                                                                                                                                                                                                                                                                                                                                                                    |
| Others row     | Candidate with `isOthers: true`: grey bar, no party brackets, spread only shown from group 3                                                                                                                                                                                                                                                                                                                                                               |
| Spread         | Config `spreadLabel`, shown as sent for every candidate; no spread when it's missing or blank                                                                                                                                                                                                                                                                                                                                                              |
| States counted | Config `spreadDescription`, with &#124;returned&#124; / &#124;total&#124; (or `{returned}` / `{total}`) replaced by `reporting.returned` / `reporting.total` (the BFF's `constituenciesReturned` / `constituenciesTotal`). If it's blank, config `statesCounted` with `{returned}` / `{total}` only, then English "18 of 36 counted". Unknown placeholders are shown as written                                                                            |
| Refresh text   | `refreshText` translation, shown next to last updated only while counting                                                                                                                                                                                                                                                                                                                                                                                  |
| LIVE button    | `liveResults` translation, then `live`, then "LIVE results"; link from config `translations.liveResultsLink`                                                                                                                                                                                                                                                                                                                                               |
| Results button | `CTA.text`, `CTA.link`                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Last updated   | `lastUpdated` translation with &#124;date&#124; (or `{date}` / `{{date}}`) replaced by `lastUpdated` (Unix seconds or milliseconds), formatted by `formatUnixTimestamp` with its default format (e.g. "16 Janairu 2027, 2:30 PM GMT") in the service's `timezone` and `datetimeLocale`. Without a placeholder it's shown as written. With no translation it's "Last updated: " plus the time in UK format, e.g. "Last updated: 16 January 2027, 14:30 GMT" |
| Subheader      | `resultsAwaiting` before counting starts, `tieCondition` for a tie, otherwise `results`                                                                                                                                                                                                                                                                                                                                                                    |
| Status message | `dataDisputed` or `dataNotAvailable` translation, in place of the subheader and results                                                                                                                                                                                                                                                                                                                                                                    |
| Winner         | `winner` translation and the winning candidate's `name`                                                                                                                                                                                                                                                                                                                                                                                                    |
| Screen reader  | Optional `votes` label (English fallback "Votes") and the config `spreadLabel`                                                                                                                                                                                                                                                                                                                                                                             |
| Explainer      | `explainer`, toggled by the `howItWorks` translation                                                                                                                                                                                                                                                                                                                                                                                                       |

Each translation is read from the results data's `translations` first. These come from the per-service election config (`1606-nigeria-election/<service>/config.json`) and use the same keys and placeholders. If a key is missing, `null` or blank, the banner uses the service config's `electionResultsBanner` (`src/app/lib/config/services/<service>.ts`), then English. Text that changes between elections, `CTA.text` and `explainer`, comes with the results data. The explainer toggle only shows when `explainer` is sent. The LIVE button only shows when config `translations.liveResultsLink` is a non-blank URL, and the results button only when `CTA.link` is. Other missing values show as `null`. Amharic and Tigrinya have no `votes` translation yet, so they fall back to "Votes".

## Behaviour

`status` sets what the banner shows:

| Status               | Shows                                                                              |
| -------------------- | ---------------------------------------------------------------------------------- |
| `NOT_YET_STARTED`    | `resultsAwaiting` subheader, candidates at 0% without bars, no last updated        |
| `COUNTING`           | `results` subheader, bars, spread and counted line                                 |
| `FINISHED`           | As counting, plus the winner when a candidate has `result.outcome`, without spread |
| `DATA_DISPUTED`      | Title, last updated and the `dataDisputed` message only                            |
| `DATA_NOT_AVAILABLE` | Title, last updated and the `dataNotAvailable` message only                        |
| `TIE_CONDITION`      | As counting, with the `tieCondition` text as the subheader and no winner           |

simorgh-bff only sends `FINISHED` or `null` so far. When `status` is `null` or `COUNTING`, the banner shows `NOT_YET_STARTED` while no states have returned and every vote share is 0, and `COUNTING` otherwise.

If the two candidates with the most votes (`totalVotes`, not counting the Others row) have the same number of votes, above 0, the banner shows `TIE_CONDITION` even when `status` is `null`, `COUNTING` or `FINISHED`. A sent `DATA_DISPUTED`, `DATA_NOT_AVAILABLE` or `NOT_YET_STARTED` status still takes priority.

The `live` variant is used by the live page `LiveElectionBanner`. It shows a LIVE label with the last updated line beside it (below it on narrow screens) above the title, visually hides the plain "Results" heading, drops the LIVE and results links, centres the explainer toggle and draws the background edge to edge. `LiveElectionBanner` uses it when the live page data has `electionResults`; otherwise it falls back to the iframe `ElectionBanner`.

The `topic` variant follows the topic page design: the title and subtitle are visually hidden but still name the region, the plain "Results" heading is visually hidden (awaiting and tie headings stay visible), the links stack full width below 400px, and the last updated line sits at the bottom.

Not done yet:

- **Spread:** the text comes only from the config `spreadLabel`, the same for every candidate. Per-candidate `achievedAreas` isn't used (simorgh-bff always sends `null` for now).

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
