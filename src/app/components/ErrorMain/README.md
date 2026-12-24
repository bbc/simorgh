## Description

Renders the main content for canonical error pages and the offline page,
including an optional status code, a title, guidance and a call-to-action link.
Its responsive layout is local to this page component and supports right-to-left
services. Browsers without CSS Grid retain the original responsive gutters and
start offsets in normal flow, with direction-aware physical offsets for older
browsers. Font sizes and line heights use each service's script metrics in
browsers without CSS custom properties, with typography breakpoints at 320px
and 600px.

## Props

| Prop                   | Type             | Required | Description                                                            |
| ---------------------- | ---------------- | -------- | ---------------------------------------------------------------------- |
| `statusCode`           | `string \| null` | Yes      | The displayed status code, or `null` when the page has no status code. |
| `title`                | `string`         | Yes      | The page heading.                                                      |
| `message`              | `string`         | Yes      | The explanatory message.                                               |
| `solutions`            | `string[]`       | Yes      | Guidance items displayed as a list.                                    |
| `callToActionFirst`    | `ReactNode`      | No       | Optional content before the link.                                      |
| `callToActionLinkText` | `string`         | Yes      | The link text.                                                         |
| `callToActionLinkUrl`  | `string`         | Yes      | The link destination.                                                  |
| `callToActionLast`     | `ReactNode`      | No       | Optional content after the link.                                       |
