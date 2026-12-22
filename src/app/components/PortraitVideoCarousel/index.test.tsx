import { act } from 'react';
import { service as pidginConfig } from '#lib/config/services/pidgin';
import hindiLivePage from '#data/hindi/live/cm93v1d6rw4pt.json';
import * as beacon from '#app/components/ATIAnalytics/beacon';
import * as intersectionObserver from '#app/hooks/useViewTracker/getIntersectionObserver';
import * as trackingRequests from '#app/lib/analyticsUtils/dispatchTrackingRequests';
import Component from '.';
import {
  screen,
  render,
  fireEvent,
} from '../react-testing-library-with-providers';
import fixture from './fixture';
import { Player, PortraitClipMediaBlock } from '../MediaLoader/types';

jest.mock('#app/hooks/useViewTracker/getIntersectionObserver', () => ({
  __esModule: true,
  ...jest.requireActual('#app/hooks/useViewTracker/getIntersectionObserver'),
}));

jest.mock('#app/lib/analyticsUtils/dispatchTrackingRequests', () => ({
  __esModule: true,
  ...jest.requireActual('#app/lib/analyticsUtils/dispatchTrackingRequests'),
}));

jest.mock('#app/components/ATIAnalytics/beacon', () => ({
  __esModule: true,
  ...jest.requireActual('#app/components/ATIAnalytics/beacon'),
}));

const eventTrackingData = {
  componentName: 'portrait-video-carousel',
};

const defaultAriaLabel = pidginConfig.default.translations.media.watch;

describe('PortraitVideoCarousel', () => {
  it.each([
    { updatedName: 'Videos', remainingTime: 500 },
    { updatedName: 'More videos', remainingTime: 1000 },
  ])(
    'records an arrow view after a rerender with group name $updatedName',
    async ({ updatedName, remainingTime }) => {
      jest.useFakeTimers();
      const observers = new Map<Element, (_isInView: boolean) => void>();
      jest
        .spyOn(intersectionObserver, 'default')
        .mockImplementation(async ({ componentViewStateSetter }) => ({
          root: null,
          rootMargin: '0px',
          scrollMargin: '0px',
          thresholds: [0.5],
          observe: element => {
            observers.set(element, componentViewStateSetter);
          },
          unobserve: jest.fn(),
          disconnect: jest.fn(),
          takeRecords: () => [],
        }));
      const dispatch = jest.spyOn(trackingRequests, 'default');
      const sendEventBeacon = jest
        .spyOn(beacon, 'sendEventBeacon')
        .mockResolvedValue();
      const groupTracker = {
        name: 'Videos',
        type: 'curation',
        position: 2,
        resourceId: 'curation-id',
        link: '/videos',
      };

      const { rerender, unmount } = render(
        <Component
          {...fixture}
          eventTrackingData={{ ...eventTrackingData, groupTracker }}
        />,
        {
          service: 'pidgin',
          toggles: { eventTracking: { enabled: true } },
          pageMetadata: {
            type: 'article',
            atiAnalytics: { pageIdentifier: 'pidgin-test-page' },
          },
        },
      );

      try {
        await act(async () => {
          await Promise.resolve();
        });
        const nextButton = screen.getByTestId('pv-scroll-right');
        expect(observers.has(nextButton)).toBe(true);

        await act(async () => {
          observers.get(nextButton)?.(true);
        });
        await act(async () => {
          jest.advanceTimersByTime(500);
        });
        rerender(
          <Component
            {...fixture}
            eventTrackingData={{
              ...eventTrackingData,
              groupTracker: { ...groupTracker, name: updatedName },
            }}
          />,
        );
        await act(async () => {
          jest.advanceTimersByTime(remainingTime - 1);
        });
        expect(dispatch).not.toHaveBeenCalled();

        await act(async () => {
          jest.advanceTimersByTime(1);
        });
        expect(dispatch).toHaveBeenCalledTimes(1);
        expect(dispatch).toHaveBeenCalledWith(
          expect.objectContaining({
            reverbParameters: expect.objectContaining({
              componentName: 'portrait-video-navigation',
              groupTracker: {
                ...groupTracker,
                name: updatedName,
                itemCount: fixture.blocks.length,
              },
              itemTracker: {
                type: 'portrait-video-carousel-navigation',
                text: 'next',
                position: 2,
              },
            }),
          }),
        );
        expect(sendEventBeacon).toHaveBeenCalledTimes(1);
        expect(sendEventBeacon).toHaveBeenCalledWith(
          expect.objectContaining({
            componentName: 'portrait-video-navigation',
            groupTracker: expect.objectContaining({ name: updatedName }),
            itemTracker: expect.objectContaining({ text: 'next' }),
          }),
        );
      } finally {
        unmount();
        jest.restoreAllMocks();
        jest.useRealTimers();
      }
    },
  );

  it('does not pause or reload the Hindi live-page carousel when its parent updates', () => {
    const blocks = hindiLivePage.data.portraitVideoItems.portraitVideo
      .blocks as PortraitClipMediaBlock[];
    const mockPlayer = {
      load: jest.fn(),
      bind: jest.fn(),
      pause: jest.fn(),
    } satisfies Partial<Player>;
    const mockRequire = jest.fn();
    const mockBump = { player: () => mockPlayer };
    const originalRequirejs = window.requirejs;
    const originalEmbeddedMedia = window.embeddedMedia;
    window.requirejs = mockRequire;
    Object.defineProperty(window, 'embeddedMedia', {
      configurable: true,
      writable: true,
      value: { api: { players: () => ({ carousel: mockPlayer }) } },
    });

    const { rerender, unmount } = render(
      <Component blocks={blocks} eventTrackingData={eventTrackingData} />,
      { service: 'hindi', pageType: 'live' },
    );

    try {
      fireEvent.click(screen.getAllByTestId('promo-button')[0]);
      const initialisePlayer = mockRequire.mock.calls[0][1];
      initialisePlayer(mockBump);
      expect(mockPlayer.load).toHaveBeenCalledTimes(1);

      // Successful polls redraw the page even when the videos are unchanged.
      rerender(
        <Component
          blocks={blocks}
          eventTrackingData={{ ...eventTrackingData }}
        />,
      );

      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(mockRequire).toHaveBeenCalledTimes(1);
      expect(mockPlayer.pause).not.toHaveBeenCalled();
      expect(mockPlayer.load).toHaveBeenCalledTimes(1);
    } finally {
      unmount();
      window.requirejs = originalRequirejs;
      window.embeddedMedia = originalEmbeddedMedia;
    }
  });

  it('Should contain the expected number of portrait video blocks', async () => {
    await act(async () => {
      render(<Component {...fixture} eventTrackingData={eventTrackingData} />);
    });

    const portraitVideoItems = screen
      .getByTestId('pv-carousel')
      .getElementsByTagName('li');

    expect(portraitVideoItems.length).toBe(fixture.blocks.length);
  });

  it('Should render the carousel heading with the correct title', async () => {
    await act(async () => {
      render(<Component {...fixture} eventTrackingData={eventTrackingData} />);
    });

    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(
      fixture.title,
    );
  });

  it('Should render a Subheading with a link when link prop is provided', async () => {
    const link = '/test-link';
    await act(async () => {
      render(
        <Component
          {...fixture}
          link={link}
          eventTrackingData={eventTrackingData}
        />,
      );
    });

    const heading = screen.getByRole('heading', { level: 2 });
    expect(heading).toHaveTextContent(fixture.title);

    const linkElement = screen.getByRole('link', { name: fixture.title });
    expect(linkElement).toHaveAttribute('href', link);
  });

  it('Should render the heading with a URI link correctly', async () => {
    const uriLink = 'https://www.bbc.com/news';
    await act(async () => {
      render(
        <Component
          {...fixture}
          link={uriLink}
          eventTrackingData={eventTrackingData}
        />,
      );
    });

    const heading = screen.getByRole('heading', { level: 2 });
    expect(heading).toHaveTextContent(fixture.title);

    const linkElement = screen.getByRole('link', { name: fixture.title });
    expect(linkElement).toHaveAttribute('href', uriLink);
  });

  it('Should render without a title', async () => {
    await act(async () => {
      render(
        <Component
          {...fixture}
          title={undefined}
          eventTrackingData={eventTrackingData}
        />,
        { service: 'pidgin' },
      );
    });

    expect(screen.queryByRole('heading', { level: 2 })).not.toBeInTheDocument();
    expect(screen.getByTestId('portrait-video-carousel')).toHaveAttribute(
      'aria-label',
      defaultAriaLabel,
    );
  });

  it('Should render without a title if link is provided but title is undefined', async () => {
    const link = '/test-link';
    await act(async () => {
      render(
        <Component
          {...fixture}
          title={undefined}
          link={link}
          eventTrackingData={eventTrackingData}
        />,
        { service: 'pidgin' },
      );
    });

    expect(screen.queryByRole('heading', { level: 2 })).not.toBeInTheDocument();
    expect(screen.getByTestId('portrait-video-carousel')).toHaveAttribute(
      'aria-label',
      defaultAriaLabel,
    );
  });

  it('Should render the PortraitCarouselNavigation component', async () => {
    await act(async () => {
      render(<Component {...fixture} eventTrackingData={eventTrackingData} />);
    });

    const leftButton = screen.getByTestId('pv-scroll-left');
    const rightButton = screen.getByTestId('pv-scroll-right');

    expect(leftButton).toBeInTheDocument();
    expect(rightButton).toBeInTheDocument();
  });

  it('Should not render anything when isLite is true', async () => {
    await act(async () => {
      render(<Component {...fixture} eventTrackingData={eventTrackingData} />, {
        isLite: true,
      });
    });

    expect(screen.queryByTestId('portrait-video-carousel')).toBeNull();
  });

  it('Should not render anything when isAmp is true', async () => {
    await act(async () => {
      render(<Component {...fixture} eventTrackingData={eventTrackingData} />, {
        isAmp: true,
      });
    });

    expect(screen.queryByTestId('portrait-video-carousel')).toBeNull();
  });

  it('Should render a skip link with the correct text', async () => {
    await act(async () => {
      render(<Component {...fixture} eventTrackingData={eventTrackingData} />);
    });

    const skipLink = screen.getByText(`Skip ${fixture.title} and continue`);
    expect(skipLink).toBeInTheDocument();
    expect(skipLink).toHaveAttribute('href', '#end-of-portrait-video-carousel');
  });

  it('Should render the skip link end marker with the correct ID', async () => {
    const { container } = await act(async () => {
      return render(
        <Component {...fixture} eventTrackingData={eventTrackingData} />,
      );
    });

    const endMarker = container.querySelector(
      '#end-of-portrait-video-carousel',
    );
    expect(endMarker).toBeInTheDocument();
    expect(endMarker).toHaveTextContent(`End of ${fixture.title}`);
  });

  it('Should render skip link with fallback text when no title is provided', async () => {
    await act(async () => {
      render(
        <Component
          {...fixture}
          title={undefined}
          eventTrackingData={eventTrackingData}
        />,
        { service: 'pidgin' },
      );
    });

    const skipLink = screen.getByText('Skip Video and continue');
    expect(skipLink).toBeInTheDocument();
  });
});
