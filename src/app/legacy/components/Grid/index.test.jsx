import {
  render,
  screen,
} from '#app/components/react-testing-library-with-providers';
import Grid, { CPSPageGrid } from '.';

const outerGridProps = {
  columns: {
    group0: 6,
    group1: 6,
    group2: 6,
    group3: 6,
    group4: 6,
    group5: 6,
  },
};

const gridItemProps = {
  item: true,
  columns: {
    group0: 2,
    group1: 2,
    group2: 2,
    group3: 2,
    group4: 2,
    group5: 2,
  },
};

const flattenRules = rules =>
  [...rules].flatMap(rule => [rule, ...flattenRules(rule.cssRules ?? [])]);

const getMediaDeclarations = (element, media) => {
  const className = [...element.classList].find(name =>
    name.startsWith('css-'),
  );
  const mediaRule = flattenRules(
    [...document.styleSheets].flatMap(sheet => [...sheet.cssRules]),
  ).find(
    rule =>
      rule.media?.mediaText === media && rule.cssText.includes(`.${className}`),
  );

  return mediaRule.cssRules[0].style;
};

describe('Grid', () => {
  it('renders nested grid content in the service direction', () => {
    render(
      <Grid {...outerGridProps} as="section" aria-label="Example grid">
        <Grid {...gridItemProps} as="article">
          <p>Grid item</p>
        </Grid>
      </Grid>,
      { service: 'arabic' },
    );

    const grid = screen.getByRole('region', { name: 'Example grid' });
    const item = screen.getByRole('article');
    expect(grid).toHaveAttribute('dir', 'rtl');
    expect(item).toHaveAttribute('dir', 'rtl');
    expect(grid).toContainElement(item);
    expect(item).toHaveTextContent('Grid item');
  });

  it('renders CPSPageGrid content without adding a main landmark by default', () => {
    render(
      <CPSPageGrid>
        <Grid {...gridItemProps}>
          <p>CPS page grid</p>
        </Grid>
      </CPSPageGrid>,
    );

    expect(screen.getByText('CPS page grid')).toBeInTheDocument();
    expect(screen.queryByRole('main')).not.toBeInTheDocument();
  });

  it.each`
    media                                                 | columns | gutter
    ${'(max-width: 14.9375rem)'}                          | ${6}    | ${'0.5rem'}
    ${'(min-width: 15rem) and (max-width: 24.9375rem)'}   | ${6}    | ${'0.5rem'}
    ${'(min-width: 25rem) and (max-width: 37.4375rem)'}   | ${6}    | ${'0.5rem'}
    ${'(min-width: 37.5rem) and (max-width: 62.9375rem)'} | ${6}    | ${'1rem'}
    ${'(min-width: 63rem) and (max-width: 79.9375rem)'}   | ${8}    | ${'1rem'}
    ${'(min-width: 80rem)'}                               | ${8}    | ${'1rem'}
  `(
    'gives CPSPageGrid $columns columns with a $gutter gutter at $media',
    ({ media, columns, gutter }) => {
      render(
        <CPSPageGrid as="main" role="main">
          <p>CPS page grid</p>
        </CPSPageGrid>,
      );

      const declarations = getMediaDeclarations(
        screen.getByRole('main'),
        media,
      );
      expect(declarations.getPropertyValue('grid-template-columns')).toBe(
        `repeat(${columns}, 1fr)`,
      );
      expect(declarations.getPropertyValue('grid-column-gap')).toBe(gutter);
    },
  );

  it('renders CPSPageGrid as a main landmark when requested', () => {
    render(
      <CPSPageGrid as="main" role="main">
        <Grid {...gridItemProps}>
          <p>CPS page grid</p>
        </Grid>
      </CPSPageGrid>,
    );

    expect(screen.getByRole('main')).toHaveTextContent('CPS page grid');
  });
});
