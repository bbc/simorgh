import { act } from '@testing-library/react';
import { render } from '#app/components/react-testing-library-with-providers';
import mockMatchMedia from '#testHelpers/mockMatchMedia';
import electionResultsFixture from '#app/pages/ArticlePage/ArticleElectionResults/fixtures';
import LiveElectionBanner from '.';

const ELEMENT_ID = 'election-banner';

// Rendered through the test provider tree, which includes AppOptimizelyProvider;
// await act so that resolves before assertions run.
const renderLiveElectionBanner = async (
  options?: Parameters<typeof render>[1],
  electionResults?: typeof electionResultsFixture,
) => {
  const results: ReturnType<typeof render>[] = [];

  await act(async () => {
    results.push(
      render(<LiveElectionBanner results={electionResults} />, options),
    );
  });

  return results[0];
};

describe('LiveElectionBanner', () => {
  beforeEach(() => {
    mockMatchMedia();
  });

  // Skips test as VJ election banners aren't used atm
  it.skip('should apply its own full-bleed wrapper class for the VJ banner', async () => {
    // persian's electionBanner config has no assocPressIframeSrc
    const { getByTestId } = await renderLiveElectionBanner({
      service: 'persian',
    });

    expect(getByTestId(ELEMENT_ID)).toHaveClass('wrapper');
  });

  it('should apply its own full-bleed wrapper class for the Associated Press banner', async () => {
    const { getByTestId } = await renderLiveElectionBanner({
      service: 'mundo',
    });

    expect(getByTestId(ELEMENT_ID)).toHaveClass('assocPressWrapper');
  });

  it('should widen the Associated Press iframe', async () => {
    const { getByTestId } = await renderLiveElectionBanner({
      service: 'mundo',
    });

    const iframe = getByTestId(ELEMENT_ID).querySelector('iframe');

    expect(iframe).toHaveClass('iframe');
  });

  it('should render the results banner without links when the page has results', async () => {
    const { getByTestId, queryByTestId, queryByRole } =
      await renderLiveElectionBanner(
        { service: 'mundo' },
        electionResultsFixture,
      );

    expect(getByTestId('election-results-wireframe')).toBeInTheDocument();
    expect(queryByTestId(ELEMENT_ID)).not.toBeInTheDocument();
    expect(queryByRole('link')).not.toBeInTheDocument();
  });
});
