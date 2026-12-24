# TextBlock

Renders an Optimo `text` block: its `paragraph` blocks with
[`ParagraphBlock`](../ParagraphBlock/README.md) and its `unorderedList` and
`orderedList` blocks with [`ListBlock`](../ListBlock/README.md). Ordered lists
are rendered as bulleted lists. It renders nothing when `blocks` is missing.

It was migrated from the legacy `containers/Text` and is named after the block
type it renders, because `Text` is already the shared typography component.

## Props

| Name                | Type                            | Description                                                                             |
| ------------------- | ------------------------------- | --------------------------------------------------------------------------------------- |
| blocks?             | OptimoBlock[] \| null           | The `text` block's child blocks.                                                        |
| isArticleBody?      | boolean                         | Marks paragraphs with `data-sticky-nav-anchor` for the sticky navigation threshold.     |
| componentsToRender? | Record&lt;string, Component&gt; | Replaces the default renderers entirely, for example to render only lists (see `Gist`). |

## How to use

```tsx
<Blocks blocks={articleBlocks} componentsToRender={{ text: TextBlock }} />
```
