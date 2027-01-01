import path from 'path';
import * as sass from 'sass';
import { getTypographyCustomProperties } from './typography';

const themeProviderPath = path.join(
  process.cwd(),
  'src/app/components/ThemeProviderSCSSModules',
);

const compileSass = (source: string) =>
  sass
    .compileString(
      `@use 'themeTokens' as theme;

${source}`,
      { loadPaths: [themeProviderPath] },
    )
    .css.replace(/\s+/g, ' ');

const compileFile = (file: string) =>
  sass
    .compile(path.join(themeProviderPath, file), {
      loadPaths: [themeProviderPath],
    })
    .css.replace(/\s+/g, ' ');

const compileStaticTypography = () =>
  compileSass(`
.static {
  @include theme.typography-from-scale-and-variant(pica, 'sans-regular');
}`);

const compileRuntimeTypography = () =>
  compileSass(`
.runtime {
  @include theme.typography-from-custom-properties;
}`);

const groupBMediaQuery =
  'min-width: 20rem\\) and \\(max-width: 37\\.4375rem\\)';
const groupDMediaQuery = 'min-width: 37\\.5rem\\)';

const extractRuleDeclarations = (css: string, pattern: RegExp) => {
  const [, body] = css.match(pattern) ?? [];
  if (!body) {
    throw new Error(`Could not find a rule matching ${pattern}`);
  }

  return Object.fromEntries(
    body
      .trim()
      .split(';')
      .filter(Boolean)
      .map(declaration => declaration.trim().split(/:\s*(.+)/)),
  );
};

// font-family, font-style, and font-weight live here too, but they never vary by breakpoint group.
const extractBaseDeclarations = (css: string, selector: string) =>
  extractRuleDeclarations(css, new RegExp(`^${selector} \\{([^}]*)\\}`));

const extractGroupBDeclarations = (css: string, selector: string) =>
  extractRuleDeclarations(
    css,
    new RegExp(`${groupBMediaQuery} \\{ ${selector} \\{([^}]*)\\}`),
  );

const extractGroupDDeclarations = (css: string, selector: string) =>
  extractRuleDeclarations(
    css,
    new RegExp(`${groupDMediaQuery} \\{ ${selector} \\{([^}]*)\\}`),
  );

describe('getTypographyCustomProperties', () => {
  it.each`
    fontVariant            | expectedFamily                                                        | expectedStyle                                                        | expectedWeight
    ${'sansRegularItalic'} | ${'var(--gel-font-variant-sans-regular-italic-font-family, inherit)'} | ${'var(--gel-font-variant-sans-regular-italic-font-style, inherit)'} | ${'var(--gel-font-variant-sans-regular-italic-font-weight, inherit)'}
    ${'sansBold'}          | ${'var(--gel-font-variant-sans-bold-font-family, inherit)'}           | ${'var(--gel-font-variant-sans-bold-font-style, inherit)'}           | ${'var(--gel-font-variant-sans-bold-font-weight, inherit)'}
    ${'serifMediumItalic'} | ${'var(--gel-font-variant-serif-medium-italic-font-family, inherit)'} | ${'var(--gel-font-variant-serif-medium-italic-font-style, inherit)'} | ${'var(--gel-font-variant-serif-medium-italic-font-weight, inherit)'}
    ${'serifLight'}        | ${'var(--gel-font-variant-serif-light-font-family, inherit)'}         | ${'var(--gel-font-variant-serif-light-font-style, inherit)'}         | ${'var(--gel-font-variant-serif-light-font-weight, inherit)'}
    ${'sansLight'}         | ${'var(--gel-font-variant-sans-light-font-family, inherit)'}          | ${'var(--gel-font-variant-sans-light-font-style, inherit)'}          | ${'var(--gel-font-variant-sans-light-font-weight, inherit)'}
  `(
    'maps $fontVariant to family, style, and weight custom properties',
    ({ fontVariant, expectedFamily, expectedStyle, expectedWeight }) => {
      const styles = getTypographyCustomProperties({ fontVariant });

      expect(styles['--gel-font-family']).toBe(expectedFamily);
      expect(styles['--gel-font-style']).toBe(expectedStyle);
      expect(styles['--gel-font-weight']).toBe(expectedWeight);
    },
  );

  it.each`
    size             | expectedScale
    ${'pica'}        | ${'pica'}
    ${'doublePica'}  | ${'double-pica'}
    ${'greatPrimer'} | ${'great-primer'}
    ${'bodyCopy'}    | ${'body-copy'}
    ${'longPrimer'}  | ${'long-primer'}
  `(
    'maps $size to responsive font-size and line-height aliases',
    ({ size, expectedScale }) => {
      expect(getTypographyCustomProperties({ size })).toEqual({
        '--gel-font-size': `var(--font-size-${expectedScale}, inherit)`,
        '--gel-line-height': `var(--line-height-${expectedScale}, inherit)`,
      });
    },
  );

  it('does not add font variant properties when only size is provided', () => {
    expect(
      Object.keys(getTypographyCustomProperties({ size: 'pica' })),
    ).toEqual(['--gel-font-size', '--gel-line-height']);
  });

  it('maps size and font variant properties together', () => {
    const styles = getTypographyCustomProperties({
      size: 'doublePica',
      fontVariant: 'serifLight',
    });

    expect(styles).toEqual({
      '--gel-font-size': 'var(--font-size-double-pica, inherit)',
      '--gel-line-height': 'var(--line-height-double-pica, inherit)',
      '--gel-font-family':
        'var(--gel-font-variant-serif-light-font-family, inherit)',
      '--gel-font-style':
        'var(--gel-font-variant-serif-light-font-style, inherit)',
      '--gel-font-weight':
        'var(--gel-font-variant-serif-light-font-weight, inherit)',
    });
  });

  it('returns no properties when neither size nor font variant is provided', () => {
    expect(getTypographyCustomProperties({})).toEqual({});
  });
});

describe('static typography', () => {
  it('references --gel-font-variant-* tokens for font-family, font-style, and font-weight', () => {
    const declarations = extractBaseDeclarations(
      compileStaticTypography(),
      '.static',
    );

    expect(declarations['font-family']).toBe(
      'var(--gel-font-variant-sans-regular-font-family)',
    );
    expect(declarations['font-style']).toBe(
      'var(--gel-font-variant-sans-regular-font-style)',
    );
    expect(declarations['font-weight']).toBe(
      'var(--gel-font-variant-sans-regular-font-weight)',
    );
  });

  it('references --font-size-* and --line-height-* scale tokens for each GEL breakpoint group', () => {
    const css = compileStaticTypography();

    // Group A shares the base rule with the invariant font-family/style/weight declarations above.
    expect(extractBaseDeclarations(css, '.static')).toMatchObject({
      'font-size': 'var(--font-size-pica-group-a)',
      'line-height': 'var(--line-height-pica-group-a)',
    });
    expect(extractGroupBDeclarations(css, '.static')).toEqual({
      'font-size': 'var(--font-size-pica-group-b)',
      'line-height': 'var(--line-height-pica-group-b)',
    });
    expect(extractGroupDDeclarations(css, '.static')).toEqual({
      'font-size': 'var(--font-size-pica-group-d)',
      'line-height': 'var(--line-height-pica-group-d)',
    });
  });
});

describe('runtime typography', () => {
  it('clears ancestor runtime inputs so omitted props inherit computed typography', () => {
    expect(
      extractBaseDeclarations(compileRuntimeTypography(), '.runtime'),
    ).toMatchObject({
      '--gel-font-family': 'initial',
      '--gel-font-style': 'initial',
      '--gel-font-weight': 'initial',
      '--gel-font-size': 'initial',
      '--gel-line-height': 'initial',
    });
  });

  it('references runtime custom properties with inherit fallbacks without breakpoint rules', () => {
    const css = compileRuntimeTypography();

    expect(extractBaseDeclarations(css, '.runtime')).toMatchObject({
      'font-family': 'var(--gel-font-family, inherit)',
      'font-style': 'var(--gel-font-style, inherit)',
      'font-weight': 'var(--gel-font-weight, inherit)',
      'font-size': 'var(--gel-font-size, inherit)',
      'line-height': 'var(--gel-line-height, inherit)',
    });
    expect(css).not.toContain('@media');
  });
});

describe('responsive typography aliases', () => {
  const css = compileFile('typographyAliases.module.scss');

  const scales = [
    'atlas',
    'elephant',
    'imperial',
    'royal',
    'foolscap',
    'canon',
    'trafalgar',
    'paragon',
    'double-pica',
    'great-primer',
    'body-copy',
    'pica',
    'long-primer',
    'brevier',
    'minion',
  ];

  const expectedAliases = (group: string) =>
    scales
      .flatMap(scale => [
        `--font-size-${scale}: var(--font-size-${scale}-group-${group});`,
        `--line-height-${scale}: var(--line-height-${scale}-group-${group});`,
      ])
      .join(' ');

  it('declares group A aliases on :root outside any media query', () => {
    expect(css).toMatch(/^:root:not\(\.unscoped\) \{ /);
    expect(css.split('@media')[0]).toBe(
      `:root:not(.unscoped) { ${expectedAliases('a')} } `,
    );
  });

  it('redeclares group B aliases on :root for 320px to 599px', () => {
    expect(css).toContain(
      `@media (min-width: 20rem) and (max-width: 37.4375rem) { :root:not(.unscoped) { ${expectedAliases('b')} } }`,
    );
  });

  it('redeclares group D aliases on :root from 600px', () => {
    expect(css).toContain(
      `@media (min-width: 37.5rem) { :root:not(.unscoped) { ${expectedAliases('d')} } }`,
    );
  });

  it('emits exactly the group B and group D media queries', () => {
    expect(css.match(/@media/g)).toHaveLength(2);
  });
});

describe('ErrorMain font fallbacks', () => {
  const scripts = [
    'arabic',
    'bengali',
    'burmese',
    'cyrillic',
    'devanagari',
    'gurmukhi',
    'latin',
    'latinWithDiacritics',
    'noAscOrDesc',
    'sinhalese',
    'tamil',
    'thai',
  ];

  const fontMetrics = [
    { attribute: 'status', scale: 'paragon' },
    { attribute: 'heading', scale: 'canon' },
  ];

  const groups = [
    { suffix: 'a', media: '' },
    {
      suffix: 'b',
      media: '@media \\(min-width: 20rem\\) \\{ ',
    },
    {
      suffix: 'd',
      media: '@media \\(min-width: 37\\.5rem\\) \\{ ',
    },
  ];

  it.each(scripts)(
    'matches the %s fallback declarations to its service metrics',
    script => {
      const css = compileFile(`fontScripts/${script}.scss`);
      const rootDeclarations = extractRuleDeclarations(
        css,
        /^:root \{([^}]*)\}/,
      );

      groups.forEach(({ suffix, media }) => {
        fontMetrics.forEach(({ attribute, scale }) => {
          const selector = `html \\[data-error-main-${attribute}\\]`;
          const precedingStatusRule =
            media && attribute === 'heading'
              ? 'html \\[data-error-main-status\\] \\{[^}]*\\} '
              : '';
          const declarations = extractRuleDeclarations(
            css,
            new RegExp(
              `${media}${precedingStatusRule}${selector} \\{([^}]*)\\}`,
            ),
          );

          expect(declarations['font-size']).toBe(
            rootDeclarations[`--font-size-${scale}-group-${suffix}`],
          );
          expect(declarations['line-height']).toBe(
            rootDeclarations[`--line-height-${scale}-group-${suffix}`],
          );
        });
      });
    },
  );

  const fontVariants = [
    'amharic',
    'bengali',
    'burmese',
    'chinese',
    'gujarati',
    'helmet',
    'hindi',
    'japanese',
    'korean',
    'marathi',
    'nepali',
    'punjabi',
    'reith',
    'reithQalam',
    'sinhala',
    'tamil',
    'telugu',
    'thai',
    'tigrinya',
  ];
  const normaliseFontFamily = (fontFamily: string) =>
    fontFamily.replace(/['"]/g, '');

  it.each(fontVariants)(
    'matches the %s heading fallback to its serif-medium font variant',
    fontVariant => {
      const css = compileFile(`fontVariants/${fontVariant}.scss`);
      const rootDeclarations = [...css.matchAll(/:root \{([^}]*)\}/g)].reduce(
        (declarations, [, body]) => ({
          ...declarations,
          ...Object.fromEntries(
            body
              .trim()
              .split(';')
              .filter(Boolean)
              .map(declaration => declaration.trim().split(/:\s*(.+)/)),
          ),
        }),
        {},
      );
      const fallbackDeclarations = extractRuleDeclarations(
        css,
        /html \[data-error-main-heading\] \{([^}]*)\}/,
      );
      const resolvedVariant =
        fontVariant === 'reith' ? 'serif-medium' : 'sans-bold';

      expect(normaliseFontFamily(fallbackDeclarations['font-family'])).toBe(
        normaliseFontFamily(
          rootDeclarations[`--${resolvedVariant}-font-family`],
        ),
      );
      expect(fallbackDeclarations['font-weight']).toBe(
        rootDeclarations[`--${resolvedVariant}-font-weight`],
      );
    },
  );
});
