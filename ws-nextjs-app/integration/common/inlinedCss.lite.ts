import runInlinedThemeTest from './inlinedTheme';

const getInlinedCss = () =>
  Array.from(document.querySelectorAll('head > style'))
    .map(el => el.textContent)
    .join('');

export default () => {
  describe('SCSS module CSS — Lite inlined styles', () => {
    it('should have at least one non-empty <style> tag in the head', () => {
      const styleEls = Array.from(document.querySelectorAll('head > style'));
      const hasContent = styleEls.some(
        el => el.textContent && el.textContent.trim() !== '',
      );

      expect(hasContent).toBe(true);
    });

    it('should tree-shake unused SCSS module palette custom properties (--brand-foreground)', () => {
      expect(getInlinedCss()).not.toContain('--brand-foreground');
    });

    it('should exclude CSS for components that are not rendered on Lite articles', () => {
      expect(
        document.querySelector('[data-testid="latest-post-button"]'),
      ).toBeNull();
      // Only LatestPostButton uses this border radius
      expect(getInlinedCss()).not.toContain('border-radius:500px');
    });

    runInlinedThemeTest(getInlinedCss);

    it('should inline CSS custom properties from the SCSS module font variants (--sans-regular-font-family)', () => {
      expect(getInlinedCss()).toContain('--sans-regular-font-family');
    });

    it('should inline @font-face declarations from the SCSS module font faces', () => {
      const css = getInlinedCss();

      expect(css).toContain('@font-face');
      expect(css).toContain('font-family:ReithSans');
    });

    it('should inline CSS module component rules (hashed class names)', () => {
      const css = getInlinedCss();

      // CSS module class names follow the pattern: hash_localName
      // This confirms CSS module extraction is working, not just global SCSS
      expect(css).toMatch(/\._?[\w-]{6}_[a-zA-Z]+/);
    });

    it('should strip unnecessary vendor prefixes left in by Emotion', () => {
      const css = getInlinedCss();

      expect(css).not.toMatch(/-webkit-box-(align|pack)\s*:/);
      expect(css).not.toMatch(/-ms-flex-(align|pack|direction|wrap)\s*:/);
    });
  });
};
