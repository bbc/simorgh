## Description

`PortraitVideoModal` renders a portrait-oriented video player inside a modal dialog, featuring a close button and full keyboard accessibility. The modal is rendered using `React.createPortal` to ensure it overlays all page content and uses a `<div role="dialog" />` for backdrop support and focus management.

It receives an array of `PortraitClipMediaBlock` objects passed directly from the BFF response and uses the `selectedVideoIndex` prop to determine which video to load initially. Playback and playlist navigation are handled by SMP, using swipable vertical navigation via `MediaLoader`.

## Temporary guide: checking playback events in Piano

Checked on **4 December 2026**: Piano TEST recorded **10 playback summaries**. The outgoing Reverb request includes both rates, but their corresponding reporting properties have **not been identified**. Event receipt is confirmed; storage and reporting of the custom numbers still need verification.

### Find the recorded events

1. Open [Piano test playback events by video ID](https://analytics.piano.io/explorer/#/classic/events/030701?period.shortcut=today&site=598343&table.properties=event_grouping,item_resource_id&table.metrics=m_events,m_unique_visitors&table.sort=label:event_name), or open Explorer and choose **Content → Events**.
2. Check the site selector is **WS_NEWS_LANGUAGES_TEST**, site **598343**. This is the `s` value in the outgoing request; it identifies the site, not the event.
3. Select **Today** for fresh tests. **Last 7 days** ends yesterday, so it excludes today's tests. For an older test, select its date.
4. In the table, open the **Event** property selector (shown as **2 properties** or **3 properties** once columns are added), search **Event - Grouping**, select it and click **Apply**. Repeat for **Item Resource ID**. Their reporting keys are `event_grouping` and `item_resource_id`.
5. Find rows with **Event** = `viewability.view` and **Event - Grouping** = `portrait-video-playback`. The **Events** column counts summaries for each **Item Resource ID**. This per-video breakdown was verified on 4 December. `portrait-video-playback` is a grouping value, not the event name.
6. To generate another summary, play a portrait video on [local Arabic](http://localhost.bbc.com:7081/arabic?renderer_env=live), then close it or move to another video. Refresh the Piano report after processing; Explorer's Today report does not refresh automatically.

### Inspect the numbers sent by the browser

1. On the local page, open Chrome DevTools → **Network**, select **All**, enable **Preserve log** / **Keep log**, and filter requests by `portrait-video-playback`.
2. Play a video, then close it or move to the next video. Select its `hit.xiti` request → **Payload**.
3. Check `s=598343`. Expand or copy the `events` JSON and find `name: "viewability.view"`, with `data.event.grouping: "portrait-video-playback"`.
4. Read `data.item.completion_rate` and `data.item.skip_rate`. They are fractions: the captured example `0.1971` / `0.8029` means **19.71% completion / 80.29% unplayed**. `watched_duration` and `duration` are milliseconds. Older prototype requests used `total_duration`; new summaries use the existing standard `duration` field, rounded to whole milliseconds. Skip rate here is `1 - completion_rate`, not the proportion of users who pressed Skip.

This verifies the outgoing payload. It does not establish that Piano stored each nested field as a queryable property.

### Check why the rates are missing from reports

1. Open [Data Management → Data Model → Properties](https://analytics.piano.io/datamanagement/#/data-model/properties/list/). This is an organisation-wide property catalogue; inspecting it does not require querying production traffic.
2. Select **All properties** and **Visibility → Show all**, then search `completion` and `skip` separately. The checks above found the standard `av_playback_completion_rate` and unrelated properties, but no matching custom completion/skip properties. These searches do not rule out a mapping under a different name.
3. Ask the analytics owner to trace `data.item.completion_rate` and `data.item.skip_rate` from the Reverb event to their actual Piano reporting keys. Confirm the numeric type, event scope, validation status and visibility. Do not assume that nested fields are automatically registered or flattened to keys such as `item_completion_rate`.
4. If a matching property exists, check its status. Piano says **Unexpected** properties are detected but ignored until validated. In Data Query, also enable **Search in inactive items** in the selector options before concluding that a property is missing. See [property statuses](https://docs.piano.io/en/analytics/properties) and [inactive items](https://docs.piano.io/en/analytics/handling-of-active-and-inactive-items).
5. If mapping or validation is needed, have the responsible owner configure it, then generate **fresh test events**. Processing-rule changes can take up to 20 minutes to deploy and are not normally retroactive; waiting alone will not fix an unmapped property. See [rule timing](https://docs.piano.io/en/analytics/will-my-data-manager-rules-be-retroactive).

The catalogue currently shows **1,000 Unexpected properties**, Piano's documented discovery limit. New unknown properties beyond that limit are ignored, so absence from this list does not establish whether the Reverb decoder produced a field. No properties were deleted or changed during this investigation.

For the current Reverb route, declaring/validating the properties may be sufficient; a BBC ingestion code change has **not** been established as necessary. The concrete setup to check with a Piano data-model administrator is:

1. Identify the actual incoming property keys for the two rates. Reuse existing properties if these already map to suitable numeric fields.
2. If absent, create the properties in **Data Management → Data Model → Properties → +** with **Event** scope, **Decimal / Percent** type, visible labels and **Validated** status. Values remain fractions (`0.25` displays as `25%`). Use the confirmed keys, not guessed names based on the nested browser JSON.
3. Confirm that each property is populated from its corresponding Reverb field on the same event as `item_resource_id`. If the existing decoding does not expose those fields, the analytics integration owner must supply that mapping; simply creating an empty property will not populate it.
4. Generate fresh TEST summaries and verify their values before building the report. This is data-model setup, not a requirement to create another dashboard or another event name. Resonance/BAG support is a separate integration task and is not a prerequisite for verifying the current Reverb route.

### Show the rates once their reporting keys are confirmed

These steps depend on the mapping check above; the custom-rate report has not yet been verified.

1. Open **Data Query** from the Piano navigation menu and create an unsaved report. Check **WS_NEWS_LANGUAGES_TEST (598343)** before running it; a new report may default to a different site.
2. Select the test date. Add **Event**, **Event - Grouping**, and the **Events** metric. Filter Event to `viewability.view` and Event - Grouping to `portrait-video-playback`.
3. Add the two confirmed numeric reporting properties. Initially inspect their values alongside **Events** to distinguish actual zeroes from missing values. Add **Item Resource ID** (`item_resource_id`) and filter it to the video's `data.item.resource_id` value from the browser request. Use an agreed version property as well if the same asset has multiple video versions.
4. To compare videos, group by **Item Resource ID** and choose each rate's column menu → **Functions → Average**. Keep **Events** as the number of recorded summaries; confirm both rates are populated on those summaries.
5. Display fractions as percentages. Average completion is the **sum of completion rates divided by the number of populated summaries**; do the same for skip rate. This gives each summary equal weight. Do not divide the play count by the rate, and do not substitute Piano's native AV completion metric for this custom measure.

See the [Data Query guide](https://docs.piano.io/en/analytics/discovery-of-the-new-data-query) for property filters and aggregation functions.

### Code findings and remaining integration work

- The modal calculates the rates and passes them through `useSwipeTracker`. [`buildReverbEventModel`](../../lib/analyticsUtils/atiUrl/index.ts) serializes them as `item.completion_rate` and `item.skip_rate`, preserving zero values. [`sendBeacon`](../../lib/analyticsUtils/sendBeacon/index.ts) forwards the item to Reverb. The browser request confirms that this emission path works.
- No registration or source-to-reporting mapping for these custom properties was found in the reviewed Simorgh integration. The analytics owner needs to confirm the external Reverb/Piano mapping and final reporting keys.
- The summary now uses the existing `duration` field. Both builders carry the video ID and total duration. Piano's catalogue confirms **Item Resource ID** (`item_resource_id`, String) and **Item Duration** (`item_duration`, Integer) are validated event properties; duration means the full length of playable media.
- Renaming the outgoing field did not change the calculation: completion still divides the unique played ranges by the original, unrounded `session.duration`, and skip remains `1 - completionRate`. Only the serialized duration metadata is rounded to whole milliseconds.
- The separate [`buildResonanceEventConfig`](../ATIAnalytics/resonance/buildResonanceEventConfig/index.ts) currently omits the custom playback fields. It identifies the component with `event.subcategory = portrait-video-playback` and uses the page identifier as grouping, following the existing Simorgh pattern. A different grouping alone is not evidence that the event identity is missing.
- The installed Resonance 2.10.0 schema and the internal [Viewability Events reference](https://bbc.atlassian.net/wiki/spaces/DAS/pages/834246866/Viewability+Events) do not declare completion, skip, unique watched duration, playback trigger or version ID fields. Supporting these through Resonance needs an agreed BAG/Resonance contract and implementation. The documented `timeViewable` means time visible on screen, so it is not a substitute for unique video sections played.
- The [Resonance integration guide](https://bbc.atlassian.net/wiki/spaces/DAS/pages/834246852/Resonance+-+TypeScript+Integration+Guide) distinguishes BAG acceptance (`200`) from dead-letter routing (`202`). Check actual backend acceptance as well as the outgoing payload. Reverb's existing viewability mechanism is documented in the [internal Reverb guide](https://bbc.atlassian.net/wiki/spaces/DAS/pages/834242510/Viewability+Events+in+Reverb+3.10.0).
- Verification on 4 December: **97 tests passed** across the modal playback, swipe tracker, Reverb event-model and Resonance builder suites using Node 24. These include integer duration and preservation of video ID/duration through Resonance. They do not verify storage of the custom rates in Piano.

### Analytics handoff: required contract and acceptance check

The following are the current Reverb source fields, not proposed Piano property keys. An analytics owner must confirm the destination keys and mappings for the custom fields, whether `viewability.view` is the appropriate event classification, and the corresponding Resonance/BAG schema. The [Reverb support guide](https://navigation.api.bbci.co.uk/docs/reverb.md) directs data/reporting questions to **#help-piano**.

| Reverb source (`data.item`) | Meaning and value format | Current contract status |
| --- | --- | --- |
| `resource_id` | Persistent video asset ID, string | Standard field; Piano `item_resource_id` is validated |
| `duration` | Full video duration, integer milliseconds | Standard field; Piano `item_duration` is validated |
| `watched_duration` | Unique played sections, milliseconds; may be fractional | Numeric mapping/validation unconfirmed |
| `completion_rate` | Unique played duration / full duration, decimal `0–1` | Numeric mapping/validation unconfirmed |
| `skip_rate` | `1 - completion_rate`, decimal `0–1` | Numeric mapping/validation unconfirmed |
| `playback_trigger` | `navigation`, `ended`, `close` or `fullscreen-exit` | String mapping/validation unconfirmed |
| `version_id` | Video version ID, string | String mapping/validation unconfirmed |

After the owner confirms/configures those mappings, record two fresh summaries for the **same video ID and version**, with different amounts watched. In TEST, filter to their event/grouping, video ID and test period. Verify both source rates appear numerically, including valid `0` and `1` values, and that the report's average equals their arithmetic mean. For example, source completion values `0.2` and `0.4` should give **30% mean completion** and **70% mean skip** across two summaries. Repeat with a second video to check the breakdown keeps the IDs separate. This verification is still outstanding; the current PR changes alone do not make the custom rates reportable.

## Props

| Name                 | Type                       | Description                                                |
| -------------------- | -------------------------- | ---------------------------------------------------------- |
| `blocks`             | `PortraitClipMediaBlock[]` | Array of raw portrait video blocks as returned by the BFF. |
| `selectedVideoIndex` | `number`                   | Index of the video to display initially in the modal.      |
| `onClose`            | `() => void`               | Callback function triggered when the modal is dismissed.   |

## Usage

```tsx
import PortraitVideoModal from './PortraitVideoModal';
import type { PortraitClipMediaBlock } from '#app/components/MediaLoader/types';

const mockBlock: PortraitClipMediaBlock = {
  type: 'portraitClipMedia',
  model: {
    type: 'video',
    images: [
      {
        source: 'https://ichef.test.bbci.co.uk/images/ic/1024xn/p01wjx8g.jpg',
        urlTemplate:
          'https://ichef.test.bbci.co.uk/images/ic/{width}xn/p01wjx8g.jpg',
      },
    ],
    video: {
      id: 'p01wjx7v',
      title: '1. 4 erros de quem estuda para concursos públicos (9x16)',
      holdingImageURL:
        'https://ichef.test.bbci.co.uk/images/ic/1024xn/p01wjx8g.jpg',
      version: {
        id: 'vpid123',
        duration: 'PT13S',
        kind: 'programme',
        guidance: null,
        territories: ['uk', 'nonuk'],
      },
      isEmbeddingAllowed: true,
    },
  },
};

<PortraitVideoModal
  blocks={[mockBlock]}
  selectedVideoIndex={0}
  onClose={() => console.log('Modal closed')}
/>;
```
## Accessibility

- `PortraitVideoModal` provides full keyboard accessibility, it adapts its navigation controls based on the type of device.

## Keyboard Navigation 
- All interactive elements contained within the modal such as (previous button, next button, close button) are fully keyboard accessible. The focus is looped within the modal when open, which allows users to cycle through by pressing tab to go forwards and shift + tab to go backwards. The modal can also be closed by pressing the escape key. 

## Device Specific Navigation

- On desktop, "previous" and "next" navigation buttons are visible and allow users to move through the video playlist using a mouse click or keyboard. 

- On mobile, "previous" and "next" buttons are available, but at 600px and above they are disabled and replaced with our own custom controls. A user can swipe vertically to navigate between the video playlist if buttons are not desired.

## Close Button

The close button is always keyboard and mouse accessible on desktop, however it is visually hidden on mobile to utilise screen space. It remains available to screen readers and keyboard users.

On mobile devices that are under 600px, the visibile close button is provided by the in-player SMP controls, not our custom modal ones for desktop. This ensures there is always a way to close the video, even when our custom close button is visually hidden.

On desktop, 600px and above, the in player close button is disabled and users can interact with our custom close button instead.

# Navigation Button Logic

Whether the navigation button is enabled or disabled state is dependent on the current position of the video within the playlist. The "previous" button is disabled on the first video and the "next" button is disabled when on the last video. This logic is handled after the playlist loads, using the `playlistLoadedCallback` event.

# Known UI Issue

Upon initial load, if selecting the first video in which case the "previous" button should be disabled, the "previous" button may appear to be enabled for a split second. This is due to the button's enabled state being set only after the playlist loads. Setting the button to disabled initially can create inconsistencies with synchronization between the DOM and React's virtual DOM. Although it seems like the button is enabled we still cannot click it, so this minor bug is accepted.

# Vanilla JS/TS for DOM

While React hooks like 'useRef' are more idiomatic, we used `document.getElementById` for simplicity as without it, can sometimes lead to unnecessary complexity such as prop-drilling and using `.current`. So we went with the approach of giving the button an id and selecting it directly keeping the code simple and less abstract.



