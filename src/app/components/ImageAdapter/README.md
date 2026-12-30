# ImageAdapter

Renders canonical iChef images with [Next.js Image](https://nextjs.org/docs/pages/api-reference/components/image). It is used by [Promo.Image](../../legacy/components/Promo/image.jsx) when the `nextJsImageAdapter` toggle is enabled.

## How it works

- Next.js Image renders the `<img>` and generates `srcset` candidates.
- The custom loader in [ichefLoader.ts](./ichefLoader.ts) replaces `{width}` in the iChef template. iChef resizes and delivers images; the Next.js optimisation endpoint (`/_next/image`) isn't used.
- Candidate widths come from `images.deviceSizes` in [next.config.js](../../../../ws-nextjs-app/next.config.js).
- If the template ends in `.webp`, the adapter adds a WebP `<source>` and falls back to the original JPEG/PNG. It doesn't add `.webp` or rewrite URLs itself; that happens upstream (the BFF for promos, `ichefURL` elsewhere).
- The `<img src>` uses the 240px original-format image for browsers without `srcset` support, such as Opera Mini.

## Props

```ts
type ImageAdapterProps = {
  src?: string; // iChef template containing {width}
  alt: string;
  width: number; // intrinsic size; also sets the aspect ratio
  height: number;
  sizes: string; // must match the consumer's layout
  loading?: 'lazy' | 'eager' | 'priority'; // default 'lazy'
  placeholder?: 'light' | 'dark' | 'none'; // default 'light'
  className?: string;
};
```

`priority` loads the image eagerly with `fetchpriority="high"` and preloads its
responsive source candidates. WebP templates preload the WebP source; other
templates preload their original format. The responsive preload omits a fixed
`href`, avoiding an unused download in browsers that do not support
`imagesrcset` on preload links.

## Limits

- **Canonical pages only.** The adapter renders nothing on AMP or Lite, so consumers must keep using the existing [Image](../Image/index.tsx) component there.
- **iChef `ace` templates only.** Sources must be HTTPS `ichef.bbci.co.uk` or `ichef.test.bbci.co.uk` URLs containing `/ace/ws/{width}/` or `/ace/standard/{width}/`. Custom loaders bypass `images.remotePatterns`, so the loader validates sources itself. Other sources render only the placeholder.

## Enabling locally

Set `nextJsImageAdapter` to `enabled: true` in [localConfig.js](../../lib/config/toggles/localConfig.js), then restart the dev server. Promo images rendered by the adapter have a `data-nimg` attribute.
