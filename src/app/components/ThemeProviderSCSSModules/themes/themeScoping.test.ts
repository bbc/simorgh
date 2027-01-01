import fs from 'fs';
import path from 'path';
import * as sass from 'sass';

const themesPath = path.join(
  process.cwd(),
  'src/app/components/ThemeProviderSCSSModules/themes',
);

const themes = fs
  .readdirSync(themesPath, { recursive: true, encoding: 'utf8' })
  .filter(file => file.endsWith('.module.scss'))
  .map(file => file.replace('.module.scss', ''));

describe('SCSS theme scoping', () => {
  it('declares typography aliases for every theme', () => {
    const { css } = sass.compile(
      path.join(themesPath, '../typographyAliases.module.scss'),
    );

    expect(new Set(css.match(/:root[^{]*(?= \{)/g))).toEqual(
      new Set([':root:not(.unscoped)']),
    );
  });

  it('gives every theme a unique name', () => {
    const names = themes.map(
      theme =>
        fs
          .readFileSync(path.join(themesPath, `${theme}.module.scss`), 'utf8')
          .match(/\$theme: '([^']+)'/)?.[1],
    );

    expect(names.length).toBeGreaterThan(0);
    expect(names).not.toContain(undefined);
    expect(new Set(names).size).toBe(themes.length);
  });

  it.each(themes)('only applies %s when its name is on the page', theme => {
    const name = fs
      .readFileSync(path.join(themesPath, `${theme}.ts`), 'utf8')
      .match(/withThemeProvider\(\w+, '([^']+)'\)/)?.[1];
    const { css } = sass.compile(path.join(themesPath, `${theme}.module.scss`));
    const rootSelectors = css.match(/:root[^{]*(?= \{)/g) ?? [];
    const scopedRoot = `:root[data-theme=${name}]:not(.unscoped)`;
    const iosSelectors = css.includes('data-is-ios-standalone')
      ? [`${scopedRoot}[data-is-ios-standalone=true]`]
      : [];

    expect(rootSelectors.length).toBeGreaterThan(0);
    expect(new Set(rootSelectors)).toEqual(
      new Set([scopedRoot, ...iosSelectors]),
    );
    expect(new Set(css.match(/[^\s{}][^{}]*(?= \[data-error-main-)/g))).toEqual(
      new Set([`html[data-theme=${name}]:not(.unscoped)`]),
    );
  });
});
