# InlineTextBlock

Renders an Optimo `inline` block: a run of `fragment` and `urlLink` blocks
wrapped in an [`InlineSpan`](../InlineSpan/README.md) carrying the block's
`lang`, so text in a different language from the page is announced correctly.
Links are rendered with [`UrlLinkBlock`](../UrlLinkBlock/README.md).

It was migrated from the legacy `containers/InlineContainer` and is named after
the block type it renders. `DecoratedInline` is a separate, Caption-specific
equivalent.

## Props

| Name      | Type          | Description                                    |
| --------- | ------------- | ---------------------------------------------- |
| blocks    | OptimoBlock[] | The `fragment` and `urlLink` blocks to render. |
| language? | string        | The `lang` attribute for the wrapping span.    |

## How to use

```tsx
<Blocks
  blocks={blocks}
  componentsToRender={{ fragment, inline: InlineTextBlock }}
/>
```
