# ListItemBlock

Renders an Optimo `listItem` block as a
[`BulletedListItem`](../BulletedList/README.md). It flattens the item's
paragraph blocks and renders their `fragment`, `inline` and `urlLink` blocks
with [`InlineTextBlock`](../InlineTextBlock/README.md) and
[`UrlLinkBlock`](../UrlLinkBlock/README.md). When `onClick` is given, it is
passed to every link (`ListBlock` uses this for click tracking).

It was migrated from the legacy `containers/BulletedListItem` and is named
after the block type it renders.

## Props

| Name     | Type               | Description                       |
| -------- | ------------------ | --------------------------------- |
| blocks   | OptimoBlock[]      | The list item's child blocks.     |
| onClick? | (event) =&gt; void | Click handler added to its links. |

## How to use

```tsx
<BulletedList>
  <Blocks blocks={blocks} componentsToRender={{ listItem: ListItemBlock }} />
</BulletedList>
```
