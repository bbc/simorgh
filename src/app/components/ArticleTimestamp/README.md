# ArticleTimestamp

Renders the first published and, when relevant, last updated timestamps for
article and media article pages, using `#app/components/TimestampContainer`
with the service's locale, timezone and alternative calendar.

A visually hidden, translated "Published" label (`translations.byline.published`)
is announced before the first timestamp. Invalid or missing timestamps render
nothing.

| Prop             | Type    | Default | Description                                                                     |
| ---------------- | ------- | ------- | ------------------------------------------------------------------------------- |
| firstPublished   | number  |         | First published time in milliseconds.                                           |
| lastPublished    | number  |         | Last published time in milliseconds.                                            |
| minutesTolerance | number  | `0`     | Updates within this many minutes of first publication are not shown as updates. |
| hasReadTime      | boolean | `false` | Removes timestamp padding when shown alongside a read time.                     |
| popOut           | boolean | `true`  | Pops the timestamp out of the content column on wide viewports (1280px and up). |
| className        | string  |         | Added to the wrapper.                                                           |

## Display rules

- Timestamps within the last 10 hours are relative (e.g. "3 hours ago"). The
  first timestamp is only relative if the article has not been updated.
- Timestamps from today show the date and time, unless the first and last
  timestamps fall on different days. Earlier timestamps show the date only.
- The last updated timestamp, with the service's `articleTimestampPrefix` and
  `articleTimestampSuffix`, is shown when the article was updated after
  `minutesTolerance` and was either published and updated today, updated within
  the last 10 hours, or updated on a different day from first publication.

Display rules are covered by the tests alongside this README. Per-service
output for every locale, timezone and alternative calendar is covered by
[`timeFormatTests`](./timeFormatTests/README.md).
