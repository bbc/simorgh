import treeshakeCssCustomProperties from '.';

describe('treeshakeCssCustomProperties', () => {
  it('removes custom properties that are never referenced', () => {
    const css = ':root{--used:#111;--unused:#222}.a{color:var(--used)}';

    expect(treeshakeCssCustomProperties(css)).toBe(
      ':root{--used:#111;}.a{color:var(--used)}',
    );
  });

  it('keeps transitively referenced custom properties', () => {
    const css =
      ':root{--base:#111;--alias:var(--base);--unused:#222}.a{color:var(--alias)}';

    expect(treeshakeCssCustomProperties(css)).toBe(
      ':root{--base:#111;--alias:var(--base);}.a{color:var(--alias)}',
    );
  });

  it('prunes theme-scoped blocks and keeps their data-theme selector', () => {
    const css =
      ":root[data-theme='news']:not(.news_unscoped__abc){--used:#111;--unused:#222}.a{color:var(--used)}";

    expect(treeshakeCssCustomProperties(css)).toBe(
      ":root[data-theme='news']{--used:#111;}.a{color:var(--used)}",
    );
  });

  it.each([
    '.news_unscoped__abc',
    '._myyDq_unscoped',
    '.news-module-scss-module__a1B2c3__unscoped',
  ])('drops the generated :not(%s) from the output', unscopedClass => {
    expect(
      treeshakeCssCustomProperties(
        `:root:not(${unscopedClass}){--used:#111}.a{color:var(--used)}`,
      ),
    ).toBe(':root{--used:#111}.a{color:var(--used)}');
  });

  it('leaves other :root:not() rules unchanged', () => {
    const css = ':root:not(.no-js){--used:#111}.a{color:var(--used)}';

    expect(treeshakeCssCustomProperties(css)).toBe(css);
  });

  it('removes a :root block that becomes empty', () => {
    const css = ':root{--unused:#222}.a{color:red}';

    expect(treeshakeCssCustomProperties(css)).toBe('.a{color:red}');
  });

  it('preserves non-custom-property declarations in :root', () => {
    const css = ':root{--unused:#222;color:red}.a{color:blue}';

    expect(treeshakeCssCustomProperties(css)).toBe(
      ':root{color:red}.a{color:blue}',
    );
  });

  it('keeps properties referenced by non-custom declarations in :root', () => {
    const css = ':root{--colour:#111;--unused:#222;color:var(--colour)}';

    expect(treeshakeCssCustomProperties(css)).toBe(
      ':root{--colour:#111;color:var(--colour)}',
    );
  });

  it('deduplicates usage across multiple :root blocks and rules', () => {
    const css =
      ':root{--a:1;--b:2}:root{--c:3}.x{width:var(--a)}.y{height:var(--c)}';

    expect(treeshakeCssCustomProperties(css)).toBe(
      ':root{--a:1;}:root{--c:3}.x{width:var(--a)}.y{height:var(--c)}',
    );
  });

  // Runtime typography sets --gel-font-family in an inline style attribute, so the
  // only reference to the variant alias lives in the HTML, not in the CSS.
  it('keeps font variant aliases referenced only from inline style attributes', () => {
    const css = [
      ":root{--serif-light-font-family:'ReithSerif';--sans-regular-font-family:'ReithSans'}",
      ':root{--gel-font-variant-serif-light-font-family:var(--serif-light-font-family, var(--sans-regular-font-family, inherit))}',
      '.InlineLink_self__abc{font-family:var(--gel-font-family, inherit)}',
    ].join('');
    const html =
      '<a style="--gel-font-family:var(--gel-font-variant-serif-light-font-family, inherit)">Hello</a>';

    const result = treeshakeCssCustomProperties(css, html);

    expect(result).toContain('--gel-font-variant-serif-light-font-family');
    expect(result).toContain("--serif-light-font-family:'ReithSerif'");
  });

  it('still removes font variant aliases that no inline style references', () => {
    const css = [
      ":root{--serif-light-font-family:'ReithSerif'}",
      ':root{--gel-font-variant-serif-light-font-family:var(--serif-light-font-family, inherit)}',
      '.InlineLink_self__abc{font-family:var(--gel-font-family, inherit)}',
    ].join('');

    expect(
      treeshakeCssCustomProperties(css, '<a>No inline typography</a>'),
    ).not.toContain('--gel-font-variant-serif-light-font-family');
  });

  describe('responsive typography aliases redeclared across breakpoints', () => {
    const css = [
      ':root{--font-size-pica-group-a:1rem;--font-size-pica-group-b:1.25rem;--font-size-pica-group-d:1.5rem;--font-size-brevier-group-a:.75rem;--font-size-brevier-group-b:.875rem;--font-size-brevier-group-d:1rem}',
      ':root{--font-size-pica:var(--font-size-pica-group-a);--font-size-brevier:var(--font-size-brevier-group-a)}',
      '@media (min-width: 20rem) and (max-width: 37.4375rem){:root{--font-size-pica:var(--font-size-pica-group-b);--font-size-brevier:var(--font-size-brevier-group-b)}}',
      '@media (min-width: 37.5rem){:root{--font-size-pica:var(--font-size-pica-group-d);--font-size-brevier:var(--font-size-brevier-group-d)}}',
      '.InlineLink_self__abc{font-size:var(--gel-font-size, inherit)}',
    ].join('');
    const html =
      '<a style="--gel-font-size:var(--font-size-pica, inherit)">Hello</a>';

    it('keeps group a, b and d values behind a used alias', () => {
      const result = treeshakeCssCustomProperties(css, html);

      ['a', 'b', 'd'].forEach(group => {
        expect(result).toContain(`--font-size-pica-group-${group}:`);
        expect(result).toContain(
          `--font-size-pica:var(--font-size-pica-group-${group})`,
        );
      });
    });

    it('prunes unused aliases and their group values in every definition', () => {
      const result = treeshakeCssCustomProperties(css, html);

      expect(result).not.toContain('--font-size-brevier');
      expect(result).not.toContain('--font-size-brevier-group-');
    });
  });
});
