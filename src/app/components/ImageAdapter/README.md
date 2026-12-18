# ImageAdapter

Renders canonical iChef images with [Next.js Image](https://nextjs.org/docs/pages/api-reference/components/image). It is used by [Promo.Image](../../legacy/components/Promo/image.jsx) when the `nextJsImageAdapter` toggle is enabled.

## How it works

- Next.js Image renders the `<img>` and generates `srcset` candidates.
- The custom loader in [ichefLoader.ts](./ichefLoader.ts) replaces `{width}` in the iChef template. iChef resizes and delivers images; the Next.js optimisation endpoint (`/_next/image`) isn't used.
- Candidate widths come from `images.deviceSizes` in [next.config.js](../../../../ws-nextjs-app/next.config.js). They must match the promo `IMAGE_RESOLUTIONS`; [nextConfig.images.test.tsx](../../../../ws-nextjs-app/nextConfig.images.test.tsx) checks the rendered candidates for each promo layout. The loader doesn't check widths at runtime, because root Jest uses Next's default `deviceSizes` and a runtime check would reject them.
- If the template ends in `.webp`, the adapter adds a WebP `<source>` and falls back to the original JPEG/PNG. Promo appends `.webp` to templates that lack it, as the existing renderer does. The adapter doesn't build iChef URLs itself; its only change is removing `.webp` to get the fallback.
- The `<img src>` uses the 240px original-format image for browsers without `srcset` support, such as Opera Mini. Unlike the existing renderer, it is never WebP, even for WebP templates.

## Props

```ts
type ImageAdapterProps = {
  src?: string; // iChef template containing {width}
  alt: string;
  width: number; // intrinsic size; also sets the aspect ratio
  height: number;
  sizes: string; // must match the consumer's layout
  loading?: 'lazy' | 'eager' | 'priority'; // default 'eager', as Image
  placeholder?: 'light' | 'dark' | 'none'; // default 'light'
  className?: string;
};
```

`priority` loads the image eagerly with `fetchpriority="high"` and preloads its
responsive source candidates. WebP templates preload the WebP source; other
templates preload their original format. The responsive preload omits a fixed
`href`, avoiding an unused download in browsers that do not support
`imagesrcset` on preload links.

## Prop decisions

- **Kept:** `src`, `alt`, `width`, `height`, `sizes`, `loading`, `placeholder`, `className`. `width` and `height` set the aspect ratio. `sizes` stays with the consumer, which owns the layout.
- **Not part of the adapter API:** `attribution`. The existing `Image` uses this prop on `amp-img` only. Passing it to a canonical promo does not display a credit with either renderer. Consumers such as `ImageWithCaption` render their own copyright text.
- **Not supported by the adapter:** preloading and caption children. Consumers that need them stay on the existing renderer. `ImageWithCaption` is a proposed second trial component, pending team confirmation.

## Limits

- **Canonical pages only.** The adapter renders nothing on AMP or Lite, so consumers must keep using the existing [Image](../Image/index.tsx) component there.
- **iChef `ace` templates only.** Sources must be HTTPS `ichef.bbci.co.uk` or `ichef.test.bbci.co.uk` URLs containing `/ace/ws/{width}/` or `/ace/standard/{width}/`. Custom loaders bypass `images.remotePatterns`, so the loader validates sources itself. The adapter renders only the placeholder for other sources, and Promo sends them to the existing renderer instead.

## Stays on the existing renderer

- **AMP and Lite.** `amp-img` must stay for AMP validation, and Lite pages show no images.
- **Portrait promo images.** These keep the blurred background, `object-fit: contain`, and no placeholder.
- **Other sources.** Programme images (`/images/ic/{width}xn/`), non-`ace` iChef paths, and concrete URLs without `{width}`.
- **Explicit defaults are eligible.** Passing `placeholder={true}`, or `false` for `preload`, `darkPlaceholder`, `hasCaption`, `fillParentAtDesktop` or `isPortraitOrientation`, is equivalent to omitting those props.
- **Behaviour the adapter cannot reproduce.** The opposite values for those options, explicit dimensions, a ref or style, and lazy loading combined with high fetch priority keep the promo on the existing renderer. [Promo.Image](../../legacy/components/Promo/image.jsx) also sends unrecognised props with defined values to that renderer; this does not add support for those props.
- **Promo consumers that can use the adapter.** `CurationPromo`, `HierarchicalGrid` and `HighImpactPromo`, for landscape canonical images.
- **Components not migrated.** Billboard, MaskedImage, ImageWithCaption, FrostedGlassPromo, MessageBanner, SocialLinks, OnDemandImage, RecommendationsPromoImage, PortraitVideoPromo, EpisodeList, PodcastPromo and the live Header keep their existing image paths. The separate [OptimoPromos Image](../../legacy/components/OptimoPromos/Image/index.jsx), used by both [RelatedContentItem](../RelatedContentSection/RelatedContentItem/index.tsx) and [LatestMediaItem](../../pages/MediaArticlePage/PagePromoSections/LatestMediaSection/LatestMediaItem/index.tsx), is also outside the trial.

## Intentional differences from the existing renderer

- **Formats and layout hints.** On the homepage, the existing renderer puts the WebP and original-format candidates and `sizes` on two `<source>` elements. The adapter keeps the WebP `<source>` and puts the original-format candidates and the same `sizes` on the `<img>`. On other canonical pages the existing renderer puts WebP candidates directly in `<img srcset>` with no original-format fallback.
- **`<img src>`.** The adapter uses the 240px original-format image (JPEG or PNG). The existing renderer uses the template's own format, so a WebP template gives a WebP `src`.
- **Decoding.** Next sets `decoding="async"`. The existing renderer keeps the browser default.
- **Attributes.** Next adds `width`, `height`, `data-nimg` and `color: transparent` to `<img>`. CSS sets the rendered size, so layout doesn't change. Next shows alt text again if the image fails to load, as the existing renderer does.
- **Preloads.** Promos do not preload by default. `preload={true}` selects the existing renderer and emits one preload link. The adapter does not emit a preload, even for `loading="priority"`.

## Enabling locally

Set `nextJsImageAdapter` to `enabled: true` in [localConfig.js](../../lib/config/toggles/localConfig.js), then restart the dev server. Promo images rendered by the adapter have a `data-nimg` attribute.
