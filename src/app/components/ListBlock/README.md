# ListBlock

Renders an Optimo `unorderedList` or `orderedList` block as a
[`BulletedList`](../BulletedList/README.md), rendering each `listItem` with
[`ListItemBlock`](../ListItemBlock/README.md).

It was migrated from the legacy `containers/BulletedList` and is named after
the block type it renders, because `BulletedList` is already the shared
presentational component.

For lists with `blockGroupType` `listWithLink`, the list gets the view tracker
and its links get click tracking, both with component name
`bullet${blockGroupIndex}` and format `CHD=bullet`.

The wrapper reproduces the legacy `GridItemMedium` layout with the
`ParagraphBlock/gridItemMedium.scss` mixin. As with the legacy container, its
1.5rem bottom margin only applies in browsers without CSS grid support (for
example Opera Mini); the legacy grid item reset it to 0 elsewhere.
`className` is applied to this wrapper; consumer overrides need to be more
specific than a single class (for example `.parent .className`).

## Props

| Name               | Type          | Description                                     |
| ------------------ | ------------- | ----------------------------------------------- |
| blocks             | OptimoBlock[] | The `listItem` blocks.                          |
| className?         | string        | Added to the wrapper.                           |
| blockGroupType?    | string        | `listWithLink` enables view and click tracking. |
| blockGroupIndex?   | number        | Used in the tracking component name.            |
| bulletPointShape?  | string        | Passed to `BulletedList`.                       |
| bulletPointColour? | string        | Passed to `BulletedList`.                       |

## How to use

```tsx
<Blocks blocks={blocks} componentsToRender={{ unorderedList: ListBlock }} />
```
