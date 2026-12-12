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

`priority` loads the image eagerly with `fetchpriority="high"`. It doesn't add a preload.

## Prop decisions

- **Kept:** `src`, `alt`, `width`, `height`, `sizes`, `loading`, `placeholder`, `className`. `width` and `height` set the aspect ratio. `sizes` stays with the consumer, which owns the layout.
- **Removed:** `attribution`. The existing `Image` renders it only in `amp-img`, so canonical pages never show it. Consumers render copyright as children, as `ImageWithCaption` does. Promo passes `attribution` through, and both renderers ignore it there.
- **Not added yet:** `preload` and `hasCaption` (with children). Only `ImageWithCaption` needs them, and it is the proposed second trial component, which needs team confirmation first. Until then, `preload` and `hasCaption` stay on the existing renderer.

## Limits

- **Canonical pages only.** The adapter renders nothing on AMP or Lite, so consumers must keep using the existing [Image](../Image/index.tsx) component there.
- **iChef `ace` templates only.** Sources must be HTTPS `ichef.bbci.co.uk` or `ichef.test.bbci.co.uk` URLs containing `/ace/ws/{width}/` or `/ace/standard/{width}/`. Custom loaders bypass `images.remotePatterns`, so the loader validates sources itself. The adapter renders only the placeholder for other sources, and Promo sends them to the existing renderer instead.

## Stays on the existing renderer

- **AMP and Lite.** `amp-img` must stay for AMP validation, and Lite pages show no images.
- **Portrait promo images.** These keep the blurred background, `object-fit: contain`, and no placeholder.
- **Other sources.** Programme images (`/images/ic/{width}xn/`), non-`ace` iChef paths, and concrete URLs without `{width}`.
- **Props the adapter cannot reproduce.** Promo routes to the existing renderer when any of these is set: `preload`, `darkPlaceholder`, `hasCaption`, `fillParentAtDesktop`, `imageRef`, `style`, `placeholder`, `width`, `height`, or `lazyLoad` with `fetchPriority="high"`. Any prop not in `ADAPTER_COMPATIBLE_PROPS` in [Promo/image.jsx](../../legacy/components/Promo/image.jsx) also routes there, so no prop is dropped silently.
- **Promo consumers that can use the adapter.** `CurationPromo`, `HierarchicalGrid` and `HighImpactPromo`, for landscape canonical images.
- **Components not migrated.** Each uses `Image` or its own image component and passes props the adapter doesn't accept, such as `preload`, `hasCaption`, `fillParentAtDesktop`, `imageRef`, `darkPlaceholder`, `aspectRatio` or its own `srcSet`: Billboard, MaskedImage, ImageWithCaption, FrostedGlassPromo, MessageBanner, SocialLinks, OnDemandImage, RecommendationsPromoImage, PortraitVideoPromo, EpisodeList, PodcastPromo, the live Header, and the OptimoPromos `Image` (used by `RelatedContentItem`).

## Intentional differences from the existing renderer

- **Formats outside the homepage.** The existing renderer uses `<picture>` only on the homepage. On other canonical pages it puts WebP candidates in `<img srcset>` with no JPEG fallback. The adapter always serves WebP with a JPEG fallback.
- **`<img src>`.** Always the 240px JPEG, even for WebP templates. The existing renderer uses the template's own format, so a WebP template gives a WebP `src`.
- **Decoding.** Next sets `decoding="async"`. The existing renderer keeps the browser default.
- **Attributes.** Next adds `width`, `height`, `data-nimg` and `color: transparent` to `<img>`. CSS sets the rendered size, so layout doesn't change. Next shows alt text again if the image fails to load, as the existing renderer does.
- **Preloads.** Neither renderer preloads promo images. A `preload` prop routes to the existing renderer, which renders one preload link.

## Enabling locally

Set `nextJsImageAdapter` to `enabled: true` in [localConfig.js](../../lib/config/toggles/localConfig.js), then restart the dev server. Promo images rendered by the adapter have a `data-nimg` attribute.
