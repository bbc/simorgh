# UrlLinkBlock

Renders an Optimo `urlLink` block as an inline link inside rich text, such as
article paragraphs and bulleted list items. It was migrated from the legacy
`containers/InlineLink` and is named after the block type it renders so it isn't
confused with the presentational [`InlineLink`](../InlineLink/README.md) it
wraps.

- `locator` is converted to a relative path for BBC domains.
- The link content is rendered from the block's `fragment` blocks, so bold and
  italic runs are preserved.
- When `isExternal` is set, an `aria-label` is built from the first fragment's
  text and the service's localised `externalLinkText`.
- On click, the consumer's `onClick` runs first. If it doesn't prevent the
  default, valid clicks are passed to the live page promo experiment's
  `useLiveLinkTracker`. Tracked, unmodified left clicks close Optimizely before
  navigating so the event is sent.

## Props

| Name        | Type                        | Description                                             |
| ----------- | --------------------------- | ------------------------------------------------------- |
| locator     | string                      | The link destination.                                   |
| blocks      | OptimoBlock[]               | The `fragment` blocks to render as the link content.    |
| isExternal? | boolean                     | Whether the link leaves the BBC; adds the `aria-label`. |
| onClick?    | (event: MouseEvent) => void | Runs before live-link tracking.                         |

## How to use

```tsx
<Blocks
  blocks={blocks}
  componentsToRender={{ fragment, urlLink: UrlLinkBlock }}
/>
```
