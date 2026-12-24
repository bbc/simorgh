# ParagraphBlock

Renders an Optimo `paragraph` block: its `fragment`, `urlLink` and `inline`
blocks inside the legacy-styled [`Paragraph`](../Paragraph/README.md), with the
service's `dir` attribute.

It was migrated from the legacy `containers/Paragraph` and is named after the
block type it renders, because `Paragraph` is already the shared presentational
component.

The wrapper reproduces the legacy `GridItemMedium` layout using the shared
`gridItemMedium.scss` mixin (also used by `ListBlock`): GEL margins at groups
0–3, grid column placement when the parent is a CSS grid, and a
`margin-inline-start` offset for browsers without CSS grid. At group 4 and above
the paragraph has `padding-inline-end` of 2.5rem. Opera Mini, which supports
neither grid nor logical properties, gets no offset or end padding.

`gridItemLarge.scss` reproduces the legacy `GridItemLarge` layout in the same
way and is shared by [`HeadingBlock`](../HeadingBlock/README.md) headlines and
[`Gist`](../Gist/README.md).

## Props

| Name           | Type          | Description                                                                |
| -------------- | ------------- | -------------------------------------------------------------------------- |
| blocks         | OptimoBlock[] | The `fragment`, `urlLink` and `inline` blocks to render.                   |
| className?     | string        | Added to the `<p>` so consumers can override its styles.                   |
| isArticleBody? | boolean       | Adds `data-sticky-nav-anchor` for the article sticky navigation threshold. |

## How to use

```tsx
<Blocks blocks={blocks} componentsToRender={{ paragraph: ParagraphBlock }} />
```
