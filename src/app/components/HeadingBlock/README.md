# HeadingBlock

Renders an Optimo `headline` or `subheadline` block on article and media
article pages: its `fragment` and `inline` blocks inside the shared
[`Heading`](../Heading/README.md), with the legacy heading styles.

It was migrated from the legacy `containers/Headings` and is named after the
block types it renders, because `Heading` is already the shared presentational
component.

- The first `headline` is an `h1` (serif medium, canon) with `id="content"` and
  `tabIndex={-1}`, so the skip link can move focus to it. Its focus outline is
  hidden. A `headline` positioned later in the page renders as a `strong`
  element without an id or tab index.
- A `subheadline` is an `h2` (sans bold, trafalgar) with `tabIndex={-1}` and an
  id derived from its text with `idSanitiser`, so it can be linked to.
- `inline` blocks render in a span with their `lang`.
- Nothing renders when the block has no fragments.

Headlines use the shared `gridItemLarge.scss` mixin and subheadlines the
`gridItemMedium.scss` mixin, both in [`ParagraphBlock`](../ParagraphBlock/README.md),
which reproduce the legacy `GridItemLarge` and `GridItemMedium` layouts.

## Props

| Name       | Type               | Description                                                                           |
| ---------- | ------------------ | ------------------------------------------------------------------------------------- |
| blocks?    | HeadingTextBlock[] | The block's `text` block, whose paragraph contains the fragments.                     |
| type       | string             | `headline` or `subheadline`; selects the level, typography, layout, id and tab index. |
| className? | string             | Added to the heading element so consumers can override its styles.                    |

## How to use

```tsx
<Blocks
  blocks={blocks}
  componentsToRender={{ headline: HeadingBlock, subheadline: HeadingBlock }}
/>
```
