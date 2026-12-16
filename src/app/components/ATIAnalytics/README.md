# ATI Analytics

This directory contains code for logging events to ATI (Piano) Analytics.

## Opera Mini page views

Canonical and Lite pages use a separate ES5-compatible inline beacon for Opera
Mini. It runs without hydration or the modern Lite device-processing script.
Lite skips its normal page-view handler on Opera Mini to avoid double-counting;
the fallback retains the Lite page's attribution.

AMP keeps `amp-analytics` for browsers that support the AMP runtime. A native
tracking image provides a JavaScript-free fallback for browsers without `srcset`,
including Opera Mini. Its `src` is a static AMP page-view URL; its sole `srcset`
candidate is an embedded transparent image. Other supported browsers select that
data URI instead of requesting the fallback beacon, avoiding duplicate page views.
The native image is permitted by the current AMP validator.

The fallback preserves service, content and article freshness metadata, but omits
the source URL and referrer macros that require the AMP runtime to expand them.
It measures image loads rather than AMP's visibility event. This is capability
detection, not a general AMP failure detector: a browser with `srcset` whose AMP
runtime fails still will not send this fallback. Opera Mini proxy-mode delivery
and AMP-cache transformations need real-device verification before release.

## Temporary article freshness tracking

Articles temporarily repurpose `experience_presentation` on Reverb page views
and `experience.presentation` on events to measure behaviour by article freshness.
This is not a layout value in Simorgh.

The cohort uses `metadata.atiAnalytics.timeUpdated`: `superFresh` for articles
under 24 hours old, `Fresh` from 24 to under 72 hours, and `stale` from 72 hours.
Only article pages and legacy text stories are tracked. Homepages, topics and
other page types omit the field, as do missing, invalid or future update timestamps.
Article page props include a server-selected reference time, which is reused
during hydration so cached HTML, pre-hydration tracking and the client page view
share the same cohort even across an age boundary. The cohort is retained across
re-renders for the same article, update timestamp and reference time.

`ReverbParamsContext` supplies the page-view property and `sendBeacon` copies it
from the current `bbcpage` into every Reverb user-action event, preserving other
experience fields such as experiment attribution. No Reverb library change is
required. The static URL helper drops custom properties, so Lite, AMP, Opera Mini
and no-JavaScript page-view URLs, and Lite event URLs, append
`experience_presentation` explicitly. Remove this temporary mapping when
dedicated freshness reporting is available.

## Logging Click Events

There is a custom hook within Simorgh that handles logging click events.

- [useClickTrackerHandler](https://github.com/bbc/simorgh/blob/latest/src/app/hooks/useClickTrackerHandler/index.jsx) is a custom hook that returns a click event handler that you can assign to the `onClick` attribute of the DOM element you'd like to click track.

You can find instructions and examples on how to set up and use this custom hook [here](https://github.com/bbc/simorgh/blob/latest/src/app/hooks/useClickTrackerHandler/README.mdx).

## Logging View Events

There is a custom hook within Simorgh that handles logging view events.

- [useViewTracker](https://github.com/bbc/simorgh/blob/latest/src/app/hooks/useViewTracker/index.jsx) is a custom hook that returns a `ref` that you can assign to DOM elements you'd like to view track.

You can find instructions and examples on how to set up and use this custom hook [here](https://github.com/bbc/simorgh/blob/latest/src/app/hooks/useViewTracker/README.mdx).

## Tag Inspector

This ATI system was set up for adverts but repurposed by the BBC for click tracking. Because of this, the names of the fields that are seen in the ATI Tag Inspector are not indicative of the BBC's use of those fields. Below is a table of the ATI label and the corresponding BBC label. In the Simorgh code, we only refer to the BBC label so that the only time discrepancy is seen is in the ATI system. The one exception is with creation/attribute, which has been referred to as `action` in code as this is more representative of the meaning.

| ATi label         | BBC label       | Usage notes                                                                                                     |
| ----------------- | --------------- | --------------------------------------------------------------------------------------------------------------- |
| campaignId        | container       |                                                                                                                 |
| creation          | attribute       | Made up of `label~type`. This has been referred to as both creation and attribute as well as action internally. |
| variant           | personalisation | Also used for tracking MVT and experimentation                                                                  |
| format            | metadata        | in the form "key1=value~key2=another_value"                                                                     |
| generalPlacement  | placement       | The page identifier                                                                                             |
| detailedPlacement | account         | 0 for not signed-in                                                                                             |
| advertiserId      | source          |                                                                                                                 |
| url               | result          |                                                                                                                 |
