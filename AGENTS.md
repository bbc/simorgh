# Agent notes

- Biome 2.4.15 can move a `@ts-expect-error` comment from above a multiline Jest callback into the callback's parameter list. In `src/app/components/Curation/index.test.tsx`, preserve the formatting suppression so the directive remains attached to the callback.
