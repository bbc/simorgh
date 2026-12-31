/* eslint-disable no-underscore-dangle */
import { renderToStaticMarkup } from 'react-dom/server';
import { ToggleContextProvider } from '#contexts/ToggleContext';
import { EventTrackingContext } from '#contexts/EventTrackingContext';
import { sendEventBeacon } from '#app/components/ATIAnalytics/beacon';
import {
  act,
  AllTheProviders,
  fireEvent,
  render,
} from '../../../components/react-testing-library-with-providers';
import { ServiceContextProvider } from '../../../contexts/ServiceContext';
import Gist from '.';
import fixtureData, { fixtureDataOneItem } from './fixtures';

jest.mock('#app/components/ATIAnalytics/beacon', () => {
  const actual = jest.requireActual('#app/components/ATIAnalytics/beacon');
  return { ...actual, sendEventBeacon: jest.fn(actual.sendEventBeacon) };
});
jest.mock('#app/components/ATIAnalytics/resonance/dispatchResonanceEvent');

const defaultToggles = {
  eventTracking: {
    enabled: true,
  },
};

const GistWithContext = ({
  blocks = fixtureData,
  toggles = defaultToggles,
}) => (
  <ToggleContextProvider toggles={toggles}>
    <ServiceContextProvider dir="ltr" service="news" lang="en-GB">
      <Gist blocks={blocks} />
    </ServiceContextProvider>
  </ToggleContextProvider>
);

describe('Gist', () => {
  const originalObserver = global.IntersectionObserver;
  const originalReverb = window.__reverb;
  const reverb = {
    isReady: jest.fn(() => true),
    userActionEvent: jest.fn(),
  };

  beforeEach(() => {
    window.__reverb = { __reverbLoadedPromise: Promise.resolve(reverb) };
  });

  afterEach(() => {
    global.IntersectionObserver = originalObserver;
    window.__reverb = originalReverb;
    jest.useRealTimers();
    jest.clearAllMocks();
  });

  it('should render the gist heading', () => {
    const { getByText } = render(<GistWithContext />);
    const gistCaption = getByText('At a glance');

    expect(gistCaption).toBeInTheDocument();
  });

  it('should render an unordered list', () => {
    const { container } = render(<GistWithContext />);

    expect(container.querySelectorAll('li').length).toEqual(5);
  });

  it('should render the gist with multiple list items', () => {
    const { container } = render(<GistWithContext />);
    expect(container.querySelectorAll('li').length).toEqual(5);
  });

  it('should render the gist with one list item', () => {
    const { container } = render(
      <GistWithContext blocks={fixtureDataOneItem} />,
    );
    expect(container.querySelectorAll('li').length).toEqual(1);
  });

  it('tracks a view after five seconds and tracks clicks on editorial links', async () => {
    jest.useFakeTimers();
    let onIntersection;
    global.IntersectionObserver = jest.fn(callback => {
      onIntersection = callback;
      return { observe: jest.fn(), disconnect: jest.fn() };
    });
    const trackingContext = {
      campaignID: 'article',
      pageIdentifier: 'news::article',
      platform: 'canonical',
      producerId: '1',
      producerName: 'NEWS',
      statsDestination: 'NEWS_GNL',
    };

    const { getByRole } = render(
      <EventTrackingContext.Provider value={trackingContext}>
        <GistWithContext />
      </EventTrackingContext.Provider>,
      { isApp: true },
    );

    await act(async () => {
      await Promise.resolve();
    });
    const link = getByRole('link', { name: /^links,/i });
    link.focus();
    act(() => {
      onIntersection([{ isIntersecting: true, intersectionRatio: 1 }]);
    });
    expect(getByRole('link', { name: /^links,/i })).toBe(link);
    expect(link).toHaveFocus();
    act(() => {
      jest.advanceTimersByTime(4999);
    });
    expect(sendEventBeacon).not.toHaveBeenCalled();
    await act(async () => {
      jest.advanceTimersByTime(1);
    });
    expect(sendEventBeacon).toHaveBeenCalledWith(
      expect.objectContaining({ componentName: 'gist', type: 'view' }),
    );
    expect(getByRole('link', { name: /^links,/i })).toBe(link);
    expect(link).toHaveFocus();
    expect(reverb.userActionEvent).toHaveBeenCalledWith(
      'viewability',
      '',
      expect.objectContaining({
        event: expect.objectContaining({ action: 'view' }),
        item: expect.objectContaining({ name: 'gist' }),
      }),
      undefined,
      undefined,
      false,
    );

    fireEvent.click(getByRole('region'));
    expect(sendEventBeacon).toHaveBeenCalledTimes(1);

    await act(async () => {
      fireEvent.click(getByRole('link', { name: /^links,/i }));
    });
    expect(sendEventBeacon).toHaveBeenCalledWith(
      expect.objectContaining({
        componentName: 'gist',
        type: 'click',
        url: 'https://www.google.com',
      }),
    );
    expect(reverb.userActionEvent).toHaveBeenCalledWith(
      'viewability',
      '',
      expect.objectContaining({
        event: expect.objectContaining({ action: 'select' }),
        item: expect.objectContaining({
          name: 'gist',
          link: 'https://www.google.com',
        }),
      }),
      undefined,
      undefined,
      true,
    );
  });

  it('renders Lite without Gist tracking attributes', () => {
    const markup = renderToStaticMarkup(
      <AllTheProviders isLite toggles={defaultToggles}>
        <GistWithContext />
      </AllTheProviders>,
    );
    const container = document.createElement('div');
    container.innerHTML = markup;
    expect(container.querySelector('[data-static-reverb-view]')).toBeNull();
    expect(container.querySelector('[data-static-reverb-click]')).toBeNull();
    expect(container.querySelectorAll('a')).toHaveLength(2);
  });

  it.each([
    { enabled: true },
    { enabled: false },
    { enabled: true, value: 'gist' },
  ])(
    'respects the Gist toggle for static canonical link tracking: %j',
    eventTracking => {
      const toggles = { eventTracking };
      const markup = renderToStaticMarkup(
        <AllTheProviders toggles={toggles}>
          <GistWithContext toggles={toggles} />
        </AllTheProviders>,
      );
      const container = document.createElement('div');
      container.innerHTML = markup;
      const links = container.querySelectorAll('a');

      expect(links).toHaveLength(2);
      links.forEach(link => {
        if (eventTracking.enabled && eventTracking.value !== 'gist') {
          expect(link).toHaveAttribute('data-static-reverb-click');
        } else {
          expect(link).not.toHaveAttribute('data-static-reverb-click');
        }
      });
    },
  );

  it('does not track Gist views or clicks in hydrated Lite', async () => {
    global.IntersectionObserver = jest.fn();
    const trackingContext = {
      campaignID: 'article',
      pageIdentifier: 'news::article',
      platform: 'lite',
      producerId: '1',
      producerName: 'NEWS',
      statsDestination: 'NEWS_GNL',
    };
    const { getByRole } = render(
      <EventTrackingContext.Provider value={trackingContext}>
        <GistWithContext />
      </EventTrackingContext.Provider>,
      { isLite: true, isApp: true },
    );

    await act(async () => {
      fireEvent.click(getByRole('link', { name: /^links,/i }));
    });
    expect(global.IntersectionObserver).not.toHaveBeenCalled();
    expect(sendEventBeacon).not.toHaveBeenCalled();
  });

  it('does not track views or clicks when event tracking is disabled', async () => {
    global.IntersectionObserver = jest.fn();
    const { getByRole } = render(
      <GistWithContext toggles={{ eventTracking: { enabled: false } }} />,
      { isApp: true },
    );

    await act(async () => {
      fireEvent.click(getByRole('link', { name: /^links,/i }));
    });

    expect(global.IntersectionObserver).not.toHaveBeenCalled();
    expect(sendEventBeacon).not.toHaveBeenCalled();
  });

  it('tracks links nested inside inline language blocks', async () => {
    const blocks = JSON.parse(JSON.stringify(fixtureData));
    const paragraph = blocks[0].model.blocks[0].model.blocks[1].model.blocks[0];
    paragraph.model.blocks = [
      {
        type: 'inline',
        model: {
          language: 'en',
          blocks: [paragraph.model.blocks[6]],
        },
      },
    ];
    const trackingContext = {
      campaignID: 'article',
      pageIdentifier: 'news::article',
      platform: 'canonical',
      producerId: '1',
      producerName: 'NEWS',
      statsDestination: 'NEWS_GNL',
    };
    const { getByRole } = render(
      <EventTrackingContext.Provider value={trackingContext}>
        <GistWithContext blocks={blocks} />
      </EventTrackingContext.Provider>,
      { isApp: true },
    );

    await act(async () => {
      fireEvent.click(getByRole('link', { name: /^links,/i }));
    });
    expect(sendEventBeacon).toHaveBeenCalledWith(
      expect.objectContaining({
        componentName: 'gist',
        type: 'click',
        url: 'https://www.google.com',
      }),
    );
  });
});
