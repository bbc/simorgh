import path from 'path';

import * as sass from 'sass';

const themeProviderPath = path.join(
  process.cwd(),
  'src/app/components/ThemeProviderSCSSModules',
);

const compileFile = (relativePath: string) =>
  sass.compile(path.join(themeProviderPath, relativePath)).css;

const normalise = (css: string) => css.replace(/\s+/g, ' ').trim();

describe('pwaTypography/reith.scss', () => {
  const css = normalise(compileFile('pwaTypography/reith.scss'));

  it('applies the typography for PWA display modes and iOS standalone mode', () => {
    expect(css).toContain(
      '@media (display-mode: standalone), (display-mode: minimal-ui), (display-mode: fullscreen), (display-mode: window-controls-overlay) {',
    );
    expect(css).toMatch(
      /:root\[data-is-ios-standalone=["']?true["']?\] \{[^}]*--serif-medium-font-family: 'ReithSerifIOSStandalone'/,
    );
  });

  it('scopes standard Reith font faces to display modes and uses separate iOS families', () => {
    const mediaQueryStart = css.indexOf('@media');
    const iosSelectorStart = css.indexOf(':root[data-is-ios-standalone');
    const iosStandaloneRules = css.slice(0, mediaQueryStart);
    const displayModeRules = css.slice(mediaQueryStart, iosSelectorStart);
    const remainingRules = css.slice(iosSelectorStart);
    const iosSansFace =
      /@font-face \{[^}]*font-family: "ReithSansIOSStandalone"[^}]*\}/;
    const iosSerifFace =
      /@font-face \{[^}]*font-family: "ReithSerifIOSStandalone"[^}]*\}/;
    const standardSansFace =
      /@font-face \{[^}]*font-family: "ReithSans"[^}]*\}/;
    const standardSerifFace =
      /@font-face \{[^}]*font-family: "ReithSerif"[^}]*\}/;

    expect(mediaQueryStart).toBeGreaterThanOrEqual(0);
    expect(iosSelectorStart).toBeGreaterThan(mediaQueryStart);
    expect(iosStandaloneRules).toMatch(iosSansFace);
    expect(iosStandaloneRules).toMatch(iosSerifFace);
    expect(displayModeRules).not.toMatch(iosSansFace);
    expect(displayModeRules).not.toMatch(iosSerifFace);
    expect(remainingRules).not.toMatch(iosSansFace);
    expect(remainingRules).not.toMatch(iosSerifFace);
    expect(displayModeRules).toMatch(standardSansFace);
    expect(displayModeRules).toMatch(standardSerifFace);
    expect(iosStandaloneRules).not.toMatch(standardSansFace);
    expect(iosStandaloneRules).not.toMatch(standardSerifFace);
    expect(remainingRules).not.toMatch(standardSansFace);
    expect(remainingRules).not.toMatch(standardSerifFace);
  });

  it('overrides the font variant custom properties with Reith', () => {
    expect(css).toContain(
      "--sans-regular-font-family: 'ReithSans', Helvetica, Arial, sans-serif;",
    );
    expect(css).toContain(
      "--sans-bold-font-family: 'ReithSans', Helvetica, Arial, sans-serif;",
    );
    expect(css).toContain(
      "--serif-medium-font-family: 'ReithSerif', Helvetica, Arial, sans-serif;",
    );
    expect(css).toContain(
      "--serif-light-font-family: 'ReithSerif', Helvetica, Arial, sans-serif;",
    );
  });

  it('declares the same Reith font faces as the shared font face files', () => {
    const sharedFontFaces = [
      'fontFaces/reith-sans-regular.scss',
      'fontFaces/reith-sans-bold.scss',
      'fontFaces/reith-serif-medium.scss',
      'fontFaces/reith-serif-light.scss',
    ];

    sharedFontFaces.forEach(fontFace => {
      const fontUrls = normalise(compileFile(fontFace)).match(
        /url\([^)]+\)/g,
      ) as string[];

      expect(fontUrls).toHaveLength(2);
      fontUrls.forEach(fontUrl => expect(css).toContain(fontUrl));
    });
  });

  it('does not alter the font size scale, which stays service specific', () => {
    expect(css).not.toContain('--font-size-');
    expect(css).not.toContain('--line-height-');
  });
});
