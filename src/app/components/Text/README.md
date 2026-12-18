## Description

The `Text` component is used to render the correct typography for the service. For example text in `mundo` would have different `font-family`, `font-size`, `line-height`, `font-weight` values from text in `arabic`.

## Props

| Name         | type   | Description                                                                                                                                                                                                                                                                                         |
| ------------ | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| as?          | string | The HTML element to render the text in e.g. `h1`, `span`, `p`. The default is `span`.                                                                                                                                                                                                               |
| fontVariant? | string | Used to render the correct `font-family`, `font-style` and `font-weight`. Possible values are `sansRegular`, `sansRegularItalic`, `sansBold`, `sansBoldItalic`, `sansLight`, `serifRegular`, `serifMedium`, `serifMediumItalic`, `serifBold`, `serifLight`. The default is `sansRegular`.           |
| size?        | string | The [BBC GEL size](https://www.bbc.co.uk/gel/features/typography#type-sizes). Possible values are `atlas`, `elephant`, `imperial`, `royal`, `foolscap`, `canon`, `trafalgar`, `paragon`, `doublePica`, `greatPrimer`, `bodyCopy`, `pica`, `longPrimer`, `brevier`, `minion`. The default is `pica`. |

## How to use

```tsx
<Text>By default, this is text in a regular sans-serif font, in pica size and inside of a span element.</Text>

<Text as="p">This is text in a regular sans-serif font, in pica size and inside of a paragraph element.</Text>

<Text size="atlas">This is text in a regular sans-serif font, in atlas size and inside of a span element.</Text>

<Text fontVariant="serifBold">This is text in a bold serif font, in pica size and inside of a span element.</Text>

<Text as="p" fontVariant="serifBold" size="atlas">This is text in a bold serif font, in atlas size and inside of a paragraph element.</Text>
```

## Styling

`Text` is styled with SCSS Modules. `size` is represented by two inline custom properties referring to responsive theme aliases. The default `fontVariant`, `sansRegular`, is set once in the stylesheet rather than written to every element's inline styles as `--gel-font-family`, `--gel-font-style` and `--gel-font-weight` custom properties, keeping AMP pages within their CSS budget. Other variants are written inline as those three custom properties. `index.module.scss` reads them with `theme.typography-from-custom-properties`, so service fonts and sizes still come from the theme. The default colour is `grey-10`.

A `style` prop is merged after those generated properties, and `className` is added alongside the component's own class.

Pass `size={null}` to inherit the font size and line height or supply them through a consumer stylesheet instead of inline custom properties.

The component's rule has a single-class specificity. To override its `color`, `font-size`, `line-height` or `font-family` from a consumer, pass a `className` and use a selector with higher specificity, for example `p.description` or `.card .title`, in the consumer's `.module.scss`.

Element-qualified selectors such as `p.description` depend on the rendered tag. If you change `as` or a `Heading`'s `level`, update the selector too; otherwise the override will no longer match.
