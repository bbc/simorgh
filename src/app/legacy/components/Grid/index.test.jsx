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
