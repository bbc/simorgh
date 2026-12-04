import * as viewTracking from '#hooks/useViewTracker';
import * as clickTracking from '#hooks/useCombinedClickTrackerHandler';
import { render } from '../react-testing-library-with-providers';
import {
  topStoriesBlocks,
  topStoriesBlocksWithLiveItem,
} from '../TopBarOJs/helpers/fixtureData';
import LivePagePromoExperiment from '.';

jest.mock('#hooks/useViewTracker', () => ({
  __esModule: true,
  ...jest.requireActual('#hooks/useViewTracker'),
}));

jest.mock('#hooks/useCombinedClickTrackerHandler', () => ({
  __esModule: true,
  ...jest.requireActual('#hooks/useCombinedClickTrackerHandler'),
}));

describe('LivePagePromoExperiment', () => {
  const livePageBlock = topStoriesBlocksWithLiveItem[1];
  const notLivePageBlock = { ...livePageBlock, isLive: false };

  it('should render a promo for the live page', () => {
    const { getByRole } = render(
      // @ts-expect-error require partial data for testing purposes
      <LivePagePromoExperiment blocks={topStoriesBlocksWithLiveItem} />,
      { service: 'hindi' },
    );

    const link = getByRole('link');

    expect(link).toHaveTextContent(livePageBlock.headline ?? '');
    expect(link).toHaveAttribute('href', livePageBlock.destinationUrl);
  });

  it.each([
    { scenario: 'Top Stories has no live page', blocks: topStoriesBlocks },
    {
      scenario: 'the live page is no longer live',
      blocks: [topStoriesBlocks[0], notLivePageBlock],
    },
  ])('should render nothing when $scenario', ({ blocks }) => {
    const { container } = render(
      // @ts-expect-error require partial data for testing purposes
      <LivePagePromoExperiment blocks={blocks} />,
      { service: 'hindi' },
    );

    expect(container).toBeEmptyDOMElement();
  });

  it('should register view and click trackers for the live promo', () => {
    const viewTrackerSpy = jest.spyOn(viewTracking, 'default');
    const clickTrackerSpy = jest.spyOn(clickTracking, 'default');
    const eventTrackingData = {
      componentName: 'top-bar-live-promo',
      experimentName: 'newswb_ws_contextual_live_promo',
      experimentVariant: 'variant',
      sendOptimizelyEvents: true,
      optimizelyViewEventName: 'live-promo-view',
      optimizelyClickEventName: 'live-promo-click',
    };

    render(
      // @ts-expect-error require partial data for testing purposes
      <LivePagePromoExperiment blocks={topStoriesBlocksWithLiveItem} />,
      { service: 'hindi' },
    );

    expect(viewTrackerSpy).toHaveBeenCalledWith(eventTrackingData);
    expect(clickTrackerSpy).toHaveBeenCalledWith({
      block: eventTrackingData,
    });
  });
});
