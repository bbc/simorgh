import runInlinedThemeTest from './inlinedTheme';

const getAmpCustomStyle = () =>
  document.querySelector('head > style[amp-custom]');

export const runAmpCssSizeTest = () => {
  it('should stay below the AMP CSS limit including inline styles', () => {
    const styleElement = getAmpCustomStyle();
    expect(styleElement).toBeInTheDocument();
    const css = styleElement?.textContent ?? '';
    const inlineStyles = Array.from(document.querySelectorAll('[style]'))
      .map(element => element.getAttribute('style') ?? '')
      .join('');

    expect(
      new TextEncoder().encode(css + inlineStyles).byteLength,
    ).toBeLessThanOrEqual(75_000);
  });
};

export default () => {
  describe('SCSS module CSS — AMP inlined styles', () => {
    it('should have a non-empty <style amp-custom> tag', () => {
      const styleEl = getAmpCustomStyle();

      expect(styleEl).toBeInTheDocument();
      expect(styleEl?.textContent?.trim()).not.toBe('');
    });

    it('should tree-shake unused SCSS module palette custom properties (--brand-foreground)', () => {
      const css = getAmpCustomStyle()?.textContent ?? '';

      expect(css).not.toContain('--brand-foreground');
    });

    it('should exclude CSS for components that are not rendered on AMP articles', () => {
      const css = getAmpCustomStyle()?.textContent ?? '';

      expect(
        document.querySelector('[data-testid="latest-post-button"]'),
      ).toBeNull();
      // Only LatestPostButton uses this border radius
      expect(css).not.toContain('border-radius:500px');
    });

    runAmpCssSizeTest();

    runInlinedThemeTest(() => getAmpCustomStyle()?.textContent ?? '');

    it('should inline CSS custom properties from the SCSS module font variants (--sans-regular-font-family)', () => {
      const css = getAmpCustomStyle()?.textContent ?? '';

      expect(css).toContain('--sans-regular-font-family');
    });

    it('should inline @font-face declarations from the SCSS module font faces', () => {
      const css = getAmpCustomStyle()?.textContent ?? '';

      expect(css).toContain('@font-face');
      expect(css).toContain('font-family:ReithSans');
    });

    it('should inline CSS module component rules (hashed class names)', () => {
      const css = getAmpCustomStyle()?.textContent ?? '';

      // CSS module class names follow the pattern: hash_localName
      // This confirms CSS module extraction is working, not just global SCSS
      expect(css).toMatch(/\._?[\w-]{6}_[a-zA-Z]+/);
    });

    it('should retain the visually hidden brand label and logo sizing rules', () => {
      const css = getAmpCustomStyle()?.textContent ?? '';
      const label = document.querySelector('[id^="BrandLink-"]');
      const labelClass = label?.className;

      expect(label).toBeInTheDocument();
      expect(labelClass).toMatch(/^_?[\w-]{6}_visuallyHiddenText$/);
      expect(css).toContain(`.${labelClass}{`);
      expect(css).toContain('clip:rect(1px,1px,1px,1px)');
      expect(css).toContain(
        'width:calc(var(--brand-height)*var(--brand-ratio))',
      );
      expect(css).toContain('aspect-ratio:var(--brand-ratio)');
      expect(css).toContain('background:var(--brand-source)');
    });

    it('should keep the prefixed logical properties that Chrome 53–68 needs', () => {
      const css = getAmpCustomStyle()?.textContent ?? '';
      const count = (property: string) =>
        css.split(new RegExp(`[{;]${property}:`)).length - 1;
      const prefixes = {
        'margin-inline-start': '-webkit-margin-start',
        'margin-inline-end': '-webkit-margin-end',
        'padding-inline-start': '-webkit-padding-start',
        'padding-inline-end': '-webkit-padding-end',
        'border-inline-start': '-webkit-border-start',
        'border-inline-end': '-webkit-border-end',
      };
      const counts = Object.entries(prefixes).map(([property, prefixed]) => ({
        property,
        unprefixed: count(property),
        prefixed: count(prefixed),
      }));

      expect(
        counts.reduce((total, { unprefixed }) => total + unprefixed, 0),
      ).toBeGreaterThan(0);
      counts.forEach(({ property, unprefixed, prefixed }) => {
        expect({ property, prefixed }).toEqual({
          property,
          prefixed: unprefixed,
        });
      });
    });

    it('should strip unnecessary vendor prefixes left in by Emotion', () => {
      const css = getAmpCustomStyle()?.textContent ?? '';

      expect(css).not.toMatch(/-webkit-box-(align|pack)\s*:/);
      expect(css).not.toMatch(/-ms-flex-(align|pack|direction|wrap)\s*:/);
    });
  });
};
