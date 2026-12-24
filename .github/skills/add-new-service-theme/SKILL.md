---
name: add-new-service-theme
description: Adds a new World Service language/service theme to the SCSS modules theming system (ThemeProviderSCSSModules). Use this when asked to add or set up a theme for a new service.
---

# Skill: Add a New Service Theme (SCSS Modules)

## Purpose
All existing World Service language themes have been migrated from Emotion CSS-in-JS to SCSS modules + CSS custom properties (`ThemeProviderSCSSModules`). This skill covers creating a theme for a **new** service using that same system going forward.

The Mundo theme is the best reference implementation to follow: `src/app/components/ThemeProviderSCSSModules/themes/mundo/`

## When to Use
Use this skill when a new World Service language/service is being added and needs a theme set up under the SCSS modules theming system.

## How the theming system works
For the Mundo theme, there is a directory including the main theme file itself: src/app/components/ThemeProviderSCSSModules/themes/mundo/mundo.ts; this file imports `mundo.module.scss` only for its side effects: the import binds no styles. Its `@use`s load the font faces and set the CSS custom properties for the theme. Bundlers only keep the import because `**/*.scss` is listed under `sideEffects` in the root `package.json`.

Each theme has a name, set both in its `.module.scss` file and in its `withThemeProvider` call. The name is rendered as `data-theme` on `<html>`, and the theme's custom properties only apply when the two match.

The theme is made available to be dynamically imported in src/app/components/ThemeProviderSCSSModules/themes/loadableConfig.ts.

## Steps
1. Inspect the mundo theme as a guide: `src/app/components/ThemeProviderSCSSModules/themes/mundo/`
2. Create a new directory for the service under `src/app/components/ThemeProviderSCSSModules/themes/<service>/`
3. Create `palette.scss` in that directory, mapping the service's palette tokens to CSS custom properties (use `src/app/components/ThemeProviderSCSSModules/themes/mundo/palette.scss` as a guide, importing from `../../palette.scss`). Declare them on `#{themeRoot.$selector}`, not `:root`
4. Create `<service>.module.scss`. Set `$theme` to the service name in the first `@use`, as `mundo.module.scss` does, then load:
   - The appropriate font face SCSS files from `../../fontFaces/`
   - The appropriate font variant SCSS file from `../../fontVariants/`
   - The appropriate font script SCSS file from `../../fontScripts/`
   - `./palette.scss`

   Then create the main `<service>.ts` theme entrypoint, passing the same name as the second argument to `withThemeProvider`, and importing:
   - `./<service>.module.scss`
   - `withThemeProvider` from `#app/components/ThemeProviderSCSSModules/withThemeProvider`
   - `brandSVG` from `../../chameleonLogos/<service>` (see step 5)
   If creating a new font variant SCSS file under
   `ThemeProviderSCSSModules/fontVariants/`, load
   `./fontVariantAliases.scss` from that file so the shared
   `--gel-font-variant-*` fallback aliases are available to the variant
   mixins.
5. **Create the chameleon logo** at `src/app/components/ThemeProviderSCSSModules/chameleonLogos/<service>.tsx` — this step is easy to miss and must not be skipped
6. **Register the theme in `loadableConfig.ts`** at `src/app/components/ThemeProviderSCSSModules/themes/loadableConfig.ts`, adding a new entry following the same pattern as `mundo` — this step is easy to miss and must not be skipped
7. Present this for feedback and iterate.

## Checklist
Before considering a new service theme complete, verify all of the following:
- [ ] `themes/<service>/palette.scss` created with correct CSS custom properties
- [ ] `themes/<service>/<service>.module.scss` created, setting `$theme` and loading font faces, variants, script, and palette
- [ ] `themes/<service>/<service>.ts` created, importing the stylesheet and brandSVG, and passing the same theme name to `withThemeProvider`
- [ ] Any new font variant file loads `fontVariantAliases.scss`
- [ ] `chameleonLogos/<service>.tsx` created
- [ ] `themes/loadableConfig.ts` updated to include the new service
