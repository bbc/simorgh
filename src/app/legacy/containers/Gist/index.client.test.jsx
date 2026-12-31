import { OptimizelyContext } from '@optimizely/react-sdk';
import { EventTrackingContext } from '#contexts/EventTrackingContext';
import {
  act,
  createEvent,
  fireEvent,
  render,
} from '#app/components/react-testing-library-with-providers';
import Gist from '.';
import fixtureData from './fixtures';

jest.mock('#app/components/LivePagePromoExperiment/engagementTracking', () => ({
  hasEnrolled: () => true,
  isWithinActivationVisit: () => true,
}));
jest.mock('#app/components/ATIAnalytics/beacon', () => ({
  sendEventBeacon: jest.fn().mockResolvedValue(undefined),
}));
jest.mock('#app/components/ATIAnalytics/resonance/dispatchResonanceEvent');

describe('Gist live links', () => {
  const optimizely = {
    track: jest.fn(),
    close: jest.fn().mockResolvedValue(undefined),
    user: { id: 'visitor', attributes: {} },
  };
  const trackingContext = {
    campaignID: 'article',
    pageIdentifier: 'news::article',
    platform: 'canonical',
    producerId: '1',
    producerName: 'HAUSA',
    statsDestination: 'NEWS_GNL',
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it.each([{ enabled: true }, { enabled: true, value: 'gist' }])(
    'tracks a modified Live link click once with toggle %j',
    async eventTracking => {
      const blocks = JSON.parse(JSON.stringify(fixtureData));
      blocks[0].model.blocks[0].model.blocks[1].model.blocks[0].model.blocks[6].model.locator =
        'https://www.bbc.com/hausa/live/c0000000000o';
      const { getByRole } = render(
        <OptimizelyContext.Provider value={{ optimizely }}>
          <EventTrackingContext.Provider value={trackingContext}>
            <Gist blocks={blocks} />
          </EventTrackingContext.Provider>
        </OptimizelyContext.Provider>,
        { service: 'hausa', pageType: 'article', toggles: { eventTracking } },
      );
      const link = getByRole('link', { name: /^links,/i });
      const event = createEvent.click(link, {
        button: 0,
        shiftKey: true,
      });

      await act(async () => {
        fireEvent(link, event);
      });
      expect(event.defaultPrevented).toBe(false);
      expect(optimizely.track).toHaveBeenCalledTimes(1);
      expect(optimizely.track).toHaveBeenCalledWith(
        'live-link-click',
        'visitor',
        {},
      );
      const nextEvent = createEvent.click(link, {
        button: 0,
        shiftKey: true,
      });
      await act(async () => {
        fireEvent(link, nextEvent);
      });
      expect(nextEvent.defaultPrevented).toBe(false);
      expect(optimizely.track).toHaveBeenCalledTimes(2);
    },
  );
});
