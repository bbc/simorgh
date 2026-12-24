# Gist

Renders an Optimo `group` block of type gist ("At a glance") on article and
media article pages: a titled region containing the summary list(s) from its
`text` blocks. The title comes from the service's `gist` translation, falling
back to `At a glance`.

Only `unorderedList` blocks inside the gist's `text` blocks are rendered, as
[`ListBlock`](../ListBlock/README.md) with square bullets. Paragraphs and
ordered lists are not rendered.

It was migrated from the legacy `containers/Gist`. Its styles reproduce the
legacy `GridItemLarge` layout with the shared `gridItemLarge.scss` mixin in
[`ParagraphBlock`](../ParagraphBlock/README.md), with a `margin-inline-start`
offset for browsers without CSS grid, and override `ListBlock`'s spacing and
typography from
`.wrapper .list` so they win on canonical, AMP and Lite. In dark UI the list
text, bullets and links are grey 8 and visited links grey 6; hover and focus
keep `InlineLink`'s postbox colour.

Intentional change from the legacy Gist: dark UI links were grey 2 on the
grey 3 background (nearly invisible), because `InlineLink`'s dark UI rule beat
the legacy grey 8 override. Unvisited links are now grey 8 (12.99:1
contrast against grey 3).

## Props

| Name   | Type          | Description                                    |
| ------ | ------------- | ---------------------------------------------- |
| blocks | OptimoBlock[] | The gist's `text` blocks containing the lists. |

## How to use

```tsx
<Blocks blocks={articleBlocks} componentsToRender={{ group: Gist }} />
```
