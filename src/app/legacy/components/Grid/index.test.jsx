import { matchers } from '@emotion/jest';
import { shouldMatchSnapshot } from '#psammead/psammead-test-helpers/src';
import { render } from '#app/components/react-testing-library-with-providers';
import Grid, { CPSPageGrid, GridItemMedium } from '.';

expect.extend(matchers);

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
  it('uses the medium grid item defaults and accepts explicit wide-screen placement', () => {
    const { getByTestId, rerender } = render(
      <GridItemMedium data-testid="item" />,
    );
    expect(getByTestId('item')).toHaveStyleRule('margin-left', '40%', {
      media: '(min-width: 80rem)',
    });

    rerender(
      <GridItemMedium data-testid="item" gridColumnStart={2} gridSpan={4} />,
    );
    expect(getByTestId('item')).toHaveStyleRule('margin-left', '25%', {
      media: '(min-width: 80rem)',
    });
  });
  shouldMatchSnapshot(
    'should render Grid with columns',
    <Grid {...outerGridProps}>
      <Grid {...gridItemProps}>
        <p>item spanning 2 out of 6 columns</p>
      </Grid>
    </Grid>,
  );

  shouldMatchSnapshot(
    'should render CPSPageGrid',
    <CPSPageGrid>
      <Grid {...gridItemProps}>
        <p>CPS page grid</p>
      </Grid>
    </CPSPageGrid>,
  );

  shouldMatchSnapshot(
    'should render CPSPageGrid with additional props',
    <CPSPageGrid as="main" role="main">
      <Grid {...gridItemProps}>
        <p>CPS page grid</p>
      </Grid>
    </CPSPageGrid>,
  );
});
