# AMP & Lite CSS Extraction

AMP and Lite render modes can only use **inline CSS** — they cannot load external stylesheets. This means every CSS rule needed to render a page must be present in a `<style>` tag in the SSR'd HTML. Canonical renders are unaffected; they load CSS chunks normally via `<link>` tags and are never involved in this process.

The extraction approach differs between development and production.

---

## Why this is needed

Next.js, by default, emits CSS as separate `.css` chunk files that are referenced by `<link>` tags in the document `<head>`. For canonical pages this works fine, but AMP and Lite pages do not support external CSS resources and instead all styles must be inlined at SSR time.

Emotion critical CSS (component-level styles) is already extracted and inlined via `@emotion/server`. The problem is **CSS Modules** (`.module.scss` files), which Next.js bundles into separate CSS chunks and does not provide a built-in mechanism to inline at render time.

---

## Development

Turbopack writes CSS chunks and a manifest for each page to `build/dev`, and updates them on every edit. `getAmpLiteCss` reads the `/_app` and current page manifests, then joins the CSS files listed for the page and for the dynamic components it rendered. Nothing is cached, so edits show on the next refresh.

The same per-page CSS-module pruning and inline CSS optimizations used in production are then applied before inlining.

---

## Production

In production, Next.js emits CSS as named chunk files. Two sources of CSS are inlined for each AMP/Lite request.

### 1. Static page CSS from `build-manifest.json` (`getBuildManifestCss`)

Next.js generates `build/build-manifest.json` at build time, mapping every page route to the exact JS and CSS files it depends on. This is the same file Next.js uses to inject `<link>` tags for canonical pages — repurposed here for inlining.

CSS only appears here when it is a **direct import of a page entry point** (e.g. a global stylesheet imported in `_app.tsx`).

At SSR time, the current page route is read from `__NEXT_DATA__.page`. CSS files from both `/_app` (shared app-level chunks, always required) and the current page route are extracted, deduplicated within the manifest, and inlined.

CSS file contents are resolved from disk on first access and then cached in-process (`cssFileCache`), so each chunk file is only read from disk once per server lifetime regardless of request volume.

Shared components imported by `_app.tsx` can contribute CSS to every page, even when those components are not rendered. These chunks must still be read; unused CSS-module selectors are removed before inlining.

### 2. Runtime dynamic import CSS from `react-loadable-manifest.json` (`getDynamicImportCss`)

`next/dynamic` components can vary per-request based on runtime page data (e.g. a media player that only renders when an article contains video). These cannot be statically known from the page route alone, so they are not captured in `build-manifest.json`.

Next.js tracks which dynamic components were rendered for each request via `__NEXT_DATA__.dynamicIds`. These IDs are cross-referenced against the `react-loadable-manifest.json` files for `/_app` and the current page in `build/server/pages`, which map each chunk ID to its emitted files. Any `.css` files found in matching entries are resolved to disk paths and their contents inlined.

**CSS chunk file path resolution:** CSS chunk files are looked up in `public/_next/` first (the location used in production standalone mode, where the server chdir's into `build/standalone/ws-nextjs-app/`), then in `build/` as a fallback (used during development and at build time). This means the same code runs correctly in both environments. File contents are cached in-process after first read (`cssFileCache`), so repeated requests for the same chunk do not incur additional disk I/O.

**Combined:**

```
inlined CSS = emotion critical CSS
            + build-manifest[/_app] CSS              (static app-level)
            + build-manifest[pageRoute] CSS          (static page dependencies)
            + loadable-manifest[dynamicIds] CSS      (runtime dynamic imports)
            (each source is deduplicated independently before concatenation)
```

### Removing unused CSS-module rules

Before combining extracted CSS-module chunks with Emotion's critical CSS,
`treeshakeCssModuleRules` removes selectors whose required hashed module class
is not referenced in the rendered HTML. This avoids shipping styles for
unrendered components, such as live-page controls on AMP articles.

The removal is deliberately conservative: global rules, Emotion rules, font
faces, keyframes, and selectors without a required module class remain.
Selectors in a comma-separated list are checked independently. Classes
referenced by AMP actions or bindings are retained, even if they are absent from
the initial `class` attributes. Canonical CSS is unchanged.

Themes that don't match the page's `data-theme` are also removed. Bundled chunks
can contain several services' themes.

The two ErrorMain fallback attributes (`data-error-main-status` and
`data-error-main-heading`) are also checked against rendered markup so their
theme rules are omitted from AMP/Lite output when the corresponding element is
absent. Other global attribute selectors remain untouched.

Unused custom properties are removed after selector pruning, then font sources
and vendor prefixes are optimised. AMP regression fixtures include the large
Hindi and Russian articles and check the combined byte size of `amp-custom`
and inline `style` attributes against the 75,000-byte limit. The AMP validator
remains the authoritative check.

---

## Where this runs in `_document.page.tsx`

CSS extraction is isolated to the `isAmp` (article only — AMP is only supported for articles) and `isLite` branches of the `render()` switch. Canonical renders never call `getAmpLiteCss` or access `__NEXT_DATA__`, so an error in the extraction logic cannot affect the default page experience.

Before inlining, `treeshakeCssModuleRules` removes selectors that require a
CSS-module class absent from the rendered HTML. This avoids shipping entire
component variants and unrelated components bundled into shared CSS chunks.
Selector lists are filtered individually using `postcss-selector-parser`;
global rules other than the two ErrorMain fallback attributes, Emotion styles,
font faces, keyframes and classes inside functional pseudo-classes are retained.
Classes mentioned in AMP bindings or templates are also retained, along with
hover, focus, attribute-dependent and responsive rules for rendered classes. No
DOM matching is used, so transient interactive states are not mistaken for
unused styles.

This runs before custom-property pruning, font-source trimming and vendor-prefix
optimization, allowing variables used only by removed rules to be removed too.
Pruning is per request, never cached by route or service: different articles and
service variants can render different components. Canonical CSS chunks are unchanged.
If CSS or selector parsing fails, the original CSS is retained and an
`amp_lite_css_tree_shake_error` is logged. The AMP integration suites assert the
75,000-byte UTF-8 limit for the author stylesheet plus inline style attributes to
catch future payload regressions.

```tsx
switch (true) {
  case isAmp && pageType === 'article': {
    const ampCss = css + getAmpLiteCss(getNextData());
    // ...
  }
  case isLite: {
    const liteCss = css + getAmpLiteCss(getNextData());
    // ...
  }
  default:
  // getAmpLiteCss and getNextData are never called here
}
```
