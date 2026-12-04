import {
  ARTICLE_PAGE,
  HOME_PAGE,
  TOPIC_PAGE,
  TV_PAGE,
  LIVE_TV_PAGE,
  AUDIO_PAGE,
  LIVE_RADIO_PAGE,
  MEDIA_ARTICLE_PAGE,
} from '#app/routes/utils/pageTypes';
import { CLICK_EVENT } from '#app/lib/analyticsUtils/analytics.const';
import LanguageNavigation from '#app/legacy/containers/Navigation/LanguageNavigation';
import useOptimizelyVariation from '#app/hooks/useOptimizelyVariation';
import { use, useRef } from 'react';
import type { VariationOf } from '#app/components/Experiment';
import {
  ExperimentContext,
  ExperimentContextProps,
} from '#app/contexts/ExperimentContext';
import {
  MY_BBC_LABEL,
  MY_BBC_LABEL_EXPERIMENT_NAME,
  MY_BBC_LABEL_EXPERIMENT_SERVICE,
  MY_BBC_LABEL_EXPERIMENT_VARIANT,
} from '#app/hooks/useMyNewsLabelTranslations/config';
import { articleDataNews } from '#pages/ArticlePage/fixtureData';
import { topStoriesBlocksWithLiveItem } from '#app/components/TopBarOJs/helpers/fixtureData';
import { OptimizelyProvider, ReactSDKClient } from '@optimizely/react-sdk';
import {
  render,
  act,
  fireEvent,
  waitFor,
  within,
} from '../react-testing-library-with-providers';
import { ServiceContext } from '../../contexts/ServiceContext';
import { service as newsConfig } from '../../lib/config/services/news';
import { service as indonesiaConfig } from '../../lib/config/services/indonesia';
import Navigation from './index';
import * as viewTracking from '../../hooks/useViewTracker';
import * as clickTracking from '../../hooks/useClickTrackerHandler';
import { sendEventBeacon } from '../ATIAnalytics/beacon';
import {
  NAVIGATION_TRACKING_COMPONENT,
  STICKY_NAVIGATION_EXPERIMENT,
  STICKY_NAVIGATION_TREATMENT,
} from './config';

const CONTROL_VARIANT = 'control';
const BRASIL_MY_NEWS_LABEL = 'Notícias para você';
const BRASIL_MASTHEAD_COMPONENT = 'brasil-my-news-masthead';
const BRASIL_MASTHEAD_CLICK_EVENT = 'brasil-my-news-masthead-clicks';
const NAVIGATION_CLICK_EVENT = 'navigation-clicks';

jest.mock('../ATIAnalytics/beacon', () => ({
  __esModule: true,
  sendEventBeacon: jest.fn().mockResolvedValue(undefined),
  default: jest.fn().mockResolvedValue(undefined),
}));

jest.mock('../../hooks/useViewTracker', () => ({
  __esModule: true,
  ...jest.requireActual('../../hooks/useViewTracker'),
}));

jest.mock('../../hooks/useClickTrackerHandler', () => ({
  __esModule: true,
  ...jest.requireActual('../../hooks/useClickTrackerHandler'),
}));

jest.mock('../../hooks/useOptimizelyVariation', () => ({
  __esModule: true,
  ...jest.requireActual('../../hooks/useOptimizelyVariation'),
  default: jest.fn(),
}));

const useOptimizelyVariationMock = jest.mocked(useOptimizelyVariation);
const mockSendEventBeacon = jest.mocked(sendEventBeacon);

describe('Navigation', () => {
  const navItems = [
    { title: 'Home', url: '/news' },
    { title: 'About', url: '/about' },
  ];

  beforeEach(() => {
    useOptimizelyVariationMock.mockClear();
    useOptimizelyVariationMock.mockReturnValue(null);
    mockSendEventBeacon.mockClear();
  });

  const createOptimizely = (variationKey: string | null = null) =>
    ({
      track: jest.fn(),
      close: jest.fn(),
      user: { attributes: {}, id: 'test-user' },
      onReady: jest.fn(() => Promise.resolve({ success: true })),
      decide: jest.fn(() => ({ variationKey })),
    }) as unknown as ReactSDKClient;

  describe('Brasil My BBC experiment', () => {
    const brasilItems = [
      { title: 'Notícias', url: '/portuguese' },
      { title: BRASIL_MY_NEWS_LABEL, url: '/portuguese/my-news' },
    ];

    beforeEach(() => {
      useOptimizelyVariationMock.mockImplementation(({ experimentName }) =>
        experimentName === MY_BBC_LABEL_EXPERIMENT_NAME
          ? MY_BBC_LABEL_EXPERIMENT_VARIANT
          : null,
      );
    });

    it('changes only the My News label and preserves its destination', () => {
      const { getByRole } = render(<Navigation navItems={brasilItems} />, {
        service: MY_BBC_LABEL_EXPERIMENT_SERVICE,
        pageType: HOME_PAGE,
      });

      expect(getByRole('link', { name: MY_BBC_LABEL })).toHaveAttribute(
        'href',
        '/portuguese/my-news',
      );
      expect(getByRole('link', { name: 'Notícias' })).toBeInTheDocument();
    });

    it.each([CONTROL_VARIANT, null] as const)(
      'retains the original label for decision %s',
      decision => {
        useOptimizelyVariationMock.mockReturnValue(decision);
        const { getByRole } = render(<Navigation navItems={brasilItems} />, {
          service: MY_BBC_LABEL_EXPERIMENT_SERVICE,
          pageType: HOME_PAGE,
        });
        expect(
          getByRole('link', { name: BRASIL_MY_NEWS_LABEL }),
        ).toBeInTheDocument();
      },
    );

    it('does not alter another service or AMP navigation', () => {
      const { getByRole, unmount } = render(
        <Navigation navItems={brasilItems} />,
        { service: 'mundo', pageType: HOME_PAGE },
      );
      expect(
        getByRole('link', { name: BRASIL_MY_NEWS_LABEL }),
      ).toBeInTheDocument();
      unmount();

      const amp = render(<Navigation navItems={brasilItems} />, {
        service: MY_BBC_LABEL_EXPERIMENT_SERVICE,
        pageType: HOME_PAGE,
        isAmp: true,
      });
      expect(
        amp.getByRole('link', { name: BRASIL_MY_NEWS_LABEL }),
      ).toBeInTheDocument();
    });

    it('attaches the experiment view tracker to the masthead', () => {
      const mastheadRef = jest.fn();
      let mastheadExperiment: ExperimentContextProps = null;
      const originalViewTracker = viewTracking.default;
      const spy = jest
        .spyOn(viewTracking, 'default')
        .mockImplementation(data => {
          if (data?.componentName === BRASIL_MASTHEAD_COMPONENT) {
            // eslint-disable-next-line react-hooks/rules-of-hooks -- runs during render, as the hook does
            mastheadExperiment = use(ExperimentContext);
            return { ref: mastheadRef };
          }
          return originalViewTracker(data);
        });

      const { getByRole, unmount } = render(
        <Navigation navItems={brasilItems} />,
        { service: MY_BBC_LABEL_EXPERIMENT_SERVICE, pageType: HOME_PAGE },
      );

      expect(spy).toHaveBeenCalledWith(
        expect.objectContaining({ componentName: BRASIL_MASTHEAD_COMPONENT }),
      );
      expect(mastheadExperiment).toEqual({
        experimentName: MY_BBC_LABEL_EXPERIMENT_NAME,
        experimentVariant: MY_BBC_LABEL_EXPERIMENT_VARIANT,
      });
      expect(mastheadRef).toHaveBeenCalledWith(
        expect.objectContaining({
          nodeType: Node.ELEMENT_NODE,
        }),
      );
      expect(
        mastheadRef.mock.calls[0][0].contains(
          getByRole('link', { name: MY_BBC_LABEL }),
        ),
      ).toBe(true);
      unmount();
      spy.mockRestore();
    });

    it.each([CONTROL_VARIANT, MY_BBC_LABEL_EXPERIMENT_VARIANT] as const)(
      'sends a dedicated link click event for %s',
      decision => {
        useOptimizelyVariationMock.mockImplementation(({ experimentName }) =>
          experimentName === MY_BBC_LABEL_EXPERIMENT_NAME ? decision : null,
        );
        const optimizely = {
          track: jest.fn(),
          close: jest.fn(),
          user: { attributes: {}, id: 'test-user' },
        } as unknown as ReactSDKClient;
        const {
          metadata: { atiAnalytics, type },
        } = articleDataNews;
        const { getByRole } = render(
          <OptimizelyProvider optimizely={optimizely} isServerSide>
            <Navigation navItems={brasilItems} />
          </OptimizelyProvider>,
          {
            pageMetadata: { atiAnalytics, type },
            pageType: HOME_PAGE,
            service: MY_BBC_LABEL_EXPERIMENT_SERVICE,
            toggles: { eventTracking: { enabled: true } },
          },
        );

        const link = getByRole('link', {
          name:
            decision === CONTROL_VARIANT ? BRASIL_MY_NEWS_LABEL : MY_BBC_LABEL,
        });
        fireEvent.click(link);
        fireEvent.click(link);

        expect(optimizely.track).toHaveBeenCalledWith(
          BRASIL_MASTHEAD_CLICK_EVENT,
          optimizely.user.id,
          optimizely.user.attributes,
        );
        expect(optimizely.track).toHaveBeenCalledTimes(2);
      },
    );

    describe('when the nav switches to the sticky tree', () => {
      const renderSwitchingToSticky = () => {
        const nonMatchingQueries = [
          '(prefers-reduced-motion: reduce)',
          '(orientation: landscape) and (max-height: 500px)',
        ];
        jest.mocked(window.matchMedia).mockImplementation(
          query =>
            ({
              media: query,
              matches: !nonMatchingQueries.includes(query),
              addEventListener: jest.fn(),
              removeEventListener: jest.fn(),
            }) as unknown as MediaQueryList,
        );
        const rect = (top: number) => ({
          x: 0,
          y: top,
          top,
          bottom: top + 88,
          left: 0,
          right: 320,
          width: 320,
          height: 88,
          toJSON: () => ({}),
        });
        const getBoundingClientRect = jest
          .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
          .mockReturnValue(rect(400));
        useOptimizelyVariationMock.mockImplementation(
          ({ experimentName, enabled = true }) => {
            if (!enabled) return null;
            if (experimentName === MY_BBC_LABEL_EXPERIMENT_NAME)
              return MY_BBC_LABEL_EXPERIMENT_VARIANT;
            if (experimentName === STICKY_NAVIGATION_EXPERIMENT)
              return STICKY_NAVIGATION_TREATMENT;
            return null;
          },
        );

        const mastheadTrackerInstances = new Set<object>();
        const viewTrackerExperiments = new Map<
          string,
          ExperimentContextProps
        >();
        const originalViewTracker = viewTracking.default;
        jest.spyOn(viewTracking, 'default').mockImplementation(data => {
          /* eslint-disable react-hooks/rules-of-hooks -- runs during render, as the hook does */
          const instance = useRef({});
          viewTrackerExperiments.set(
            data?.componentName ?? '',
            use(ExperimentContext),
          );
          /* eslint-enable react-hooks/rules-of-hooks */
          if (data?.componentName === BRASIL_MASTHEAD_COMPONENT) {
            mastheadTrackerInstances.add(instance.current);
          }
          return originalViewTracker(data);
        });

        const { container } = render(
          <>
            <Navigation navItems={brasilItems} />
            <main>
              <p data-sticky-nav-anchor>Article body</p>
            </main>
          </>,
          { service: MY_BBC_LABEL_EXPERIMENT_SERVICE, pageType: ARTICLE_PAGE },
        );
        const stickyTreeBeforeScroll = container.querySelector(
          '[data-e2e="sticky-nav"]',
        );
        // Scroll past the article start, which activates sticky navigation.
        getBoundingClientRect.mockReturnValue(rect(-288));
        fireEvent.scroll(window);

        return {
          container,
          stickyTreeBeforeScroll,
          mastheadTrackerInstances,
          viewTrackerExperiments,
        };
      };

      const defaultMatchMedia = jest
        .mocked(window.matchMedia)
        .getMockImplementation();

      afterEach(() => {
        jest.restoreAllMocks();
        if (defaultMatchMedia) {
          jest.mocked(window.matchMedia).mockImplementation(defaultMatchMedia);
        }
      });

      it('keeps one masthead view tracker, so it sends one view', () => {
        const { container, stickyTreeBeforeScroll, mastheadTrackerInstances } =
          renderSwitchingToSticky();

        expect(stickyTreeBeforeScroll).toBeNull();
        expect(
          container.querySelector('[data-e2e="sticky-nav"]'),
        ).toBeInTheDocument();
        expect(mastheadTrackerInstances.size).toBe(1);
      });

      it('keeps sticky navigation attribution for the rest of the nav', () => {
        const { viewTrackerExperiments } = renderSwitchingToSticky();

        expect(viewTrackerExperiments.get(BRASIL_MASTHEAD_COMPONENT)).toEqual({
          experimentName: MY_BBC_LABEL_EXPERIMENT_NAME,
          experimentVariant: MY_BBC_LABEL_EXPERIMENT_VARIANT,
        });
        expect(
          viewTrackerExperiments.get(NAVIGATION_TRACKING_COMPONENT),
        ).toEqual({
          experimentName: STICKY_NAVIGATION_EXPERIMENT,
          experimentVariant: STICKY_NAVIGATION_TREATMENT,
        });
      });
    });

    it('sends one Piano click with both experiment attributions', () => {
      const rect = jest
        .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
        .mockReturnValue({
          x: 0,
          y: 0,
          top: 0,
          bottom: 0,
          left: 0,
          right: 0,
          width: 0,
          height: 0,
          toJSON: () => ({}),
        });
      useOptimizelyVariationMock.mockImplementation(({ experimentName }) => {
        if (experimentName === MY_BBC_LABEL_EXPERIMENT_NAME)
          return MY_BBC_LABEL_EXPERIMENT_VARIANT;
        if (experimentName === STICKY_NAVIGATION_EXPERIMENT)
          return CONTROL_VARIANT;
        return null;
      });
      const optimizely = {
        track: jest.fn(),
        close: jest.fn(),
        user: { attributes: {}, id: 'test-user' },
      } as unknown as ReactSDKClient;
      const {
        metadata: { atiAnalytics, type },
      } = articleDataNews;
      const { getByRole } = render(
        <OptimizelyProvider optimizely={optimizely} isServerSide>
          <Navigation navItems={brasilItems} />
          <main>
            <p data-sticky-nav-anchor>Article body</p>
          </main>
        </OptimizelyProvider>,
        {
          pageMetadata: { atiAnalytics, type },
          pageType: ARTICLE_PAGE,
          service: MY_BBC_LABEL_EXPERIMENT_SERVICE,
          toggles: { eventTracking: { enabled: true } },
        },
      );
      fireEvent.scroll(window);
      fireEvent.click(getByRole('link', { name: MY_BBC_LABEL }));

      expect(optimizely.track).toHaveBeenCalledWith(
        NAVIGATION_CLICK_EVENT,
        optimizely.user.id,
        optimizely.user.attributes,
      );
      expect(optimizely.track).toHaveBeenCalledWith(
        BRASIL_MASTHEAD_CLICK_EVENT,
        optimizely.user.id,
        optimizely.user.attributes,
      );
      rect.mockRestore();

      return waitFor(() => {
        const clickBeacons = mockSendEventBeacon.mock.calls
          .map(([trackingData]) => trackingData)
          .filter(({ type: trackingType }) => trackingType === CLICK_EVENT);

        expect(clickBeacons).toHaveLength(1);
        expect(clickBeacons[0]).toEqual(
          expect.objectContaining({
            experimentName: MY_BBC_LABEL_EXPERIMENT_NAME,
            experimentVariant: MY_BBC_LABEL_EXPERIMENT_VARIANT,
            additionalExperimentAttributions: [
              {
                experimentName: STICKY_NAVIGATION_EXPERIMENT,
                experimentVariant: CONTROL_VARIANT,
              },
            ],
          }),
        );
      });
    });
  });

  describe('sticky navigation experiment', () => {
    beforeEach(() => {
      // Decide sticky navigation for real, through the Optimizely client.
      const { default: realUseOptimizelyVariation } = jest.requireActual<
        typeof import('#app/hooks/useOptimizelyVariation')
      >('#app/hooks/useOptimizelyVariation');
      useOptimizelyVariationMock.mockImplementation(props =>
        props.experimentName === 'newswb_ws_sticky_navigation'
          ? realUseOptimizelyVariation(props)
          : null,
      );
    });

    it('does not request a decision on non-article pages', async () => {
      const optimizely = createOptimizely('control');

      render(
        <OptimizelyProvider optimizely={optimizely} isServerSide>
          <Navigation navItems={navItems} />
        </OptimizelyProvider>,
        { pageType: HOME_PAGE, service: 'news' },
      );

      fireEvent.scroll(window);
      await act(() => Promise.resolve());

      expect(optimizely.decide).not.toHaveBeenCalled();
    });

    it('sends a navigation click event for the control variant', async () => {
      jest
        .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
        .mockReturnValue({
          x: 0,
          y: 0,
          top: 0,
          bottom: 0,
          left: 0,
          right: 0,
          width: 0,
          height: 0,
          toJSON: () => ({}),
        });
      const optimizely = createOptimizely('control');
      const {
        metadata: { atiAnalytics, type },
      } = articleDataNews;

      const { getByRole } = render(
        <OptimizelyProvider optimizely={optimizely} isServerSide>
          <>
            <Navigation navItems={navItems} />
            <main>
              <p data-sticky-nav-anchor>Article body</p>
            </main>
          </>
        </OptimizelyProvider>,
        {
          pageMetadata: { atiAnalytics, type },
          pageType: ARTICLE_PAGE,
          service: 'news',
          toggles: { eventTracking: { enabled: true } },
        },
      );

      await waitFor(() =>
        expect(optimizely.decide).toHaveBeenCalledWith(
          'newswb_ws_sticky_navigation',
        ),
      );

      fireEvent.click(getByRole('link', { name: 'Home' }));

      expect(optimizely.track).toHaveBeenCalledWith(
        NAVIGATION_CLICK_EVENT,
        optimizely.user.id,
        optimizely.user.attributes,
      );
    });
  });

  describe('live page promo experiment', () => {
    const livePageBlock = topStoriesBlocksWithLiveItem[1];

    const renderWithLivePageExperiment = (
      variation: VariationOf<'newswb_ws_contextual_live_promo'> | null,
    ) => {
      useOptimizelyVariationMock.mockImplementation(
        ({ experimentName, enabled = true }) =>
          enabled && experimentName === 'newswb_ws_contextual_live_promo'
            ? variation
            : null,
      );

      return render(
        <Navigation
          navItems={navItems}
          // @ts-expect-error require partial data for testing purposes
          propsForTopBarOJComponent={{ blocks: topStoriesBlocksWithLiveItem }}
        />,
        { pageType: ARTICLE_PAGE, service: 'mundo' },
      );
    };

    it('should render the live page promo for the "on" variation', () => {
      const { getByTestId } = renderWithLivePageExperiment('on');

      expect(
        within(getByTestId('top-bar-live-promo')).getByRole('link'),
      ).toHaveAttribute('href', livePageBlock.destinationUrl);
    });

    it.each([null, 'control'] as const)(
      'should not render the live page promo for the %s variation',
      variation => {
        const { queryByTestId } = renderWithLivePageExperiment(variation);

        expect(queryByTestId('top-bar-live-promo')).not.toBeInTheDocument();
      },
    );

    it('attributes promo clicks to the live page promo experiment, not sticky navigation', async () => {
      useOptimizelyVariationMock.mockImplementation(({ experimentName }) => {
        if (experimentName === 'newswb_ws_contextual_live_promo') return 'on';
        if (experimentName === 'newswb_ws_sticky_navigation') return 'control';
        return null;
      });
      const {
        metadata: { atiAnalytics, type },
      } = articleDataNews;

      const { getByTestId } = render(
        <Navigation
          navItems={navItems}
          // @ts-expect-error require partial data for testing purposes
          propsForTopBarOJComponent={{ blocks: topStoriesBlocksWithLiveItem }}
        />,
        {
          pageMetadata: { atiAnalytics, type },
          pageType: ARTICLE_PAGE,
          service: 'mundo',
          toggles: { eventTracking: { enabled: true } },
        },
      );

      fireEvent.click(
        within(getByTestId('top-bar-live-promo')).getByRole('link'),
      );

      await waitFor(() =>
        expect(mockSendEventBeacon).toHaveBeenCalledWith(
          expect.objectContaining({
            componentName: 'top-bar-live-promo',
            experimentName: 'newswb_ws_contextual_live_promo',
            experimentVariant: 'on',
          }),
        ),
      );
    });

    it('should not render the live page promo on the live environment', () => {
      process.env.SIMORGH_APP_ENV = 'live';

      const { queryByTestId } = renderWithLivePageExperiment('on');
      delete process.env.SIMORGH_APP_ENV;

      expect(queryByTestId('top-bar-live-promo')).not.toBeInTheDocument();
    });
  });

  it('does not enable sticky navigation on AMP', () => {
    const { container } = render(<Navigation navItems={navItems} />, {
      service: 'mundo',
      isAmp: true,
    });

    expect(container.querySelector('[data-e2e="sticky-nav"]')).toBeNull();
  });

  it('should correctly render canonical navigation', () => {
    const { container } = render(<Navigation navItems={navItems} />, {
      bbcOrigin: 'https://www.test.bbc.co.uk',
      id: 'c0000000000o',
      isAmp: false,
      pageType: ARTICLE_PAGE,
      service: 'news',
      statusCode: 200,
      pathname: '/news',
    });
    expect(container).toMatchSnapshot();
  });

  it('should correctly render amp navigation', () => {
    const { container } = render(<Navigation navItems={navItems} />, {
      bbcOrigin: 'https://www.test.bbc.co.uk',
      id: 'c0000000000o',
      isAmp: true,
      pageType: ARTICLE_PAGE,
      service: 'news',
      statusCode: 200,
      pathname: '/news',
    });
    expect(container).toMatchSnapshot();
  });

  it('should correctly render canonical navigation on non-home navigation page', () => {
    const { container } = render(<Navigation navItems={navItems} />, {
      bbcOrigin: 'https://www.test.bbc.co.uk',
      id: 'c0000000000o',
      isAmp: false,
      pageType: ARTICLE_PAGE,
      service: 'news',
      statusCode: 200,
      pathname: '/about',
    });
    expect(container).toMatchSnapshot();
  });

  it('should correctly render amp navigation on non-home navigation page', () => {
    const { container } = render(<Navigation navItems={navItems} />, {
      bbcOrigin: 'https://www.test.bbc.co.uk',
      id: 'c0000000000o',
      isAmp: true,
      pageType: ARTICLE_PAGE,
      service: 'news',
      statusCode: 200,
      pathname: '/about',
    });
    expect(container).toMatchSnapshot();
  });

  it('should correctly render canonical navigation on a URL not associated with navigation items', () => {
    const { container } = render(<Navigation navItems={navItems} />, {
      bbcOrigin: 'https://www.test.bbc.co.uk',
      id: 'c0000000000o',
      isAmp: false,
      pageType: ARTICLE_PAGE,
      service: 'news',
      statusCode: 200,
      pathname: '/not-a-navigation-page',
    });
    expect(container).toMatchSnapshot();
  });

  it('should correctly render amp navigation on a URL not associated with navigation items', () => {
    const { container } = render(<Navigation navItems={navItems} />, {
      bbcOrigin: 'https://www.test.bbc.co.uk',
      id: 'c0000000000o',
      isAmp: true,
      pageType: ARTICLE_PAGE,
      service: 'news',
      statusCode: 200,
      pathname: '/not-a-navigation-page',
    });
    expect(container).toMatchSnapshot();
  });

  it('should render navigation links in the correct format', () => {
    const { navigation } = newsConfig.default;

    const { getAllByRole } = render(<Navigation navItems={navigation} />, {
      bbcOrigin: 'https://www.test.bbc.co.uk',
      id: 'c0000000000o',
      isAmp: false,
      pageType: ARTICLE_PAGE,
      service: 'news',
      statusCode: 200,
      pathname: '/news',
    });
    const listItems = getAllByRole('listitem');

    (navigation ?? []).forEach((navItem, index) => {
      const link = listItems[index].querySelector('a');
      const href = link?.getAttribute('href');
      expect(href).toEqual(navItem.url);
    });
  });

  it('should prefer navItems prop over service config', () => {
    const { getAllByText, queryAllByText } = render(
      <Navigation navItems={navItems} />,
      {
        bbcOrigin: 'https://www.test.bbc.co.uk',
        id: 'c0000000000o',
        isAmp: false,
        pageType: ARTICLE_PAGE,
        service: 'news',
        statusCode: 200,
        pathname: '/news',
      },
    );

    expect(getAllByText('Home').length).toBeGreaterThan(0);
    expect(getAllByText('About').length).toBeGreaterThan(0);
    expect(queryAllByText('World')).toHaveLength(0);
  });

  it('should fall back to service config when navItems are not provided', () => {
    const { navigation } = indonesiaConfig.default;

    const { getAllByText } = render(<Navigation />, {
      bbcOrigin: 'https://www.test.bbc.co.uk',
      id: 'c0000000000o',
      isAmp: false,
      pageType: ARTICLE_PAGE,
      service: 'indonesia',
      statusCode: 200,
      pathname: '/indonesia',
    });

    const fallbackConfig = navigation?.[0]?.title ?? 'Home';
    const elements = getAllByText(fallbackConfig);

    expect(elements[0]).toBeInTheDocument();
  });

  it('should fall back to service config when navItems are not provided on amp', () => {
    const { navigation } = indonesiaConfig.default;

    const { getAllByText } = render(<Navigation />, {
      bbcOrigin: 'https://www.test.bbc.co.uk',
      id: 'c0000000000o',
      isAmp: true,
      pageType: ARTICLE_PAGE,
      service: 'indonesia',
      statusCode: 200,
      pathname: '/indonesia',
    });

    const fallbackConfig = navigation?.[0]?.title ?? 'Home';
    const elements = getAllByText(fallbackConfig);

    expect(elements[0]).toBeInTheDocument();
  });

  it('should render nothing when navItems is an empty array', () => {
    const { container } = render(<Navigation navItems={[]} />, {
      bbcOrigin: 'https://www.test.bbc.co.uk',
      id: 'c0000000000o',
      isAmp: false,
      pageType: ARTICLE_PAGE,
      service: 'news',
      statusCode: 200,
      pathname: '/news',
    });

    expect(container.firstChild).toBeNull();
  });

  it('should not render listItem in scrollable list when hideOnLiteSite is true and isLite is true', () => {
    const { ...rest } = newsConfig.default;
    const mockNavigation = [
      { title: 'Home', url: '/home', hideOnLiteSite: true, subItems: [] },
      { title: 'News', url: '/news', subItems: [] },
      { title: 'Sport', url: '/sport', subItems: [] },
    ];

    const navigationComponent = (
      <ServiceContext.Provider value={{ navigation: mockNavigation, ...rest }}>
        <Navigation navItems={mockNavigation} />
      </ServiceContext.Provider>
    );

    const { queryByText } = render(navigationComponent, {
      bbcOrigin: 'https://www.test.bbc.co.uk',
      id: 'c0000000000o',
      isAmp: false,
      pageType: ARTICLE_PAGE,
      service: 'news',
      statusCode: 200,
      pathname: '/news',
      isLite: true,
    });

    expect(queryByText(mockNavigation[0].title)).not.toBeInTheDocument();
  });

  it('should render listItem in scrollable list when hideOnLiteSite is true and isLite is false', () => {
    const { ...rest } = newsConfig.default;
    const mockNavigation = [
      { title: 'Home', url: '/home', hideOnLiteSite: true },
      { title: 'News', url: '/news' },
      { title: 'Sport', url: '/sport' },
    ];

    const navigationComponent = (
      <ServiceContext.Provider value={{ navigation: mockNavigation, ...rest }}>
        <Navigation navItems={mockNavigation} />
      </ServiceContext.Provider>
    );

    const { queryAllByText } = render(navigationComponent, {
      bbcOrigin: 'https://www.test.bbc.co.uk',
      id: 'c0000000000o',
      isAmp: false,
      pageType: ARTICLE_PAGE,
      service: 'news',
      statusCode: 200,
      pathname: '/news',
      isLite: false,
    });

    expect(queryAllByText(mockNavigation[0].title)[0]).toBeVisible();
  });

  it('should render listItem in scrollable list when hideOnLiteSite is false/not set', () => {
    const { ...rest } = newsConfig.default;
    const mockNavigation = [
      { title: 'Home', url: '/home', subItems: [] },
      { title: 'News', url: '/news', subItems: [] },
      { title: 'Sport', url: '/sport', subItems: [] },
    ];

    const navigationComponent = (
      <ServiceContext.Provider value={{ navigation: mockNavigation, ...rest }}>
        <Navigation navItems={mockNavigation} />
      </ServiceContext.Provider>
    );

    const { queryAllByText } = render(navigationComponent, {
      bbcOrigin: 'https://www.test.bbc.co.uk',
      id: 'c0000000000o',
      isAmp: false,
      pageType: ARTICLE_PAGE,
      service: 'news',
      statusCode: 200,
      pathname: '/news',
      isLite: false,
    });

    expect(queryAllByText(mockNavigation[0].title)[0]).toBeVisible();
  });

  it('should not render Watch/Listen items on the Lite site even when hideOnLiteSite is false', () => {
    const { ...rest } = newsConfig.default;
    const mockNavigation = [
      { title: 'Home', url: '/home', hideOnLiteSite: false },
      { title: 'Watch', url: '/watch', type: 'watch', hideOnLiteSite: false },
      {
        title: 'Listen',
        url: '/listen',
        type: 'listen',
        hideOnLiteSite: false,
      },
    ];

    const navigationComponent = (
      <ServiceContext.Provider value={{ navigation: mockNavigation, ...rest }}>
        <Navigation navItems={mockNavigation} />
      </ServiceContext.Provider>
    );

    const { queryByText, queryAllByText } = render(navigationComponent, {
      bbcOrigin: 'https://www.test.bbc.co.uk',
      id: 'c0000000000o',
      isAmp: false,
      pageType: ARTICLE_PAGE,
      service: 'news',
      statusCode: 200,
      pathname: '/news',
      isLite: true,
    });

    expect(queryByText('Watch')).not.toBeInTheDocument();
    expect(queryByText('Listen')).not.toBeInTheDocument();
    expect(queryAllByText('Home').length).toBeGreaterThan(0);
  });

  it('should render Watch/Listen items on the non-Lite site', () => {
    const { ...rest } = newsConfig.default;
    const mockNavigation = [
      { title: 'Home', url: '/home', hideOnLiteSite: false },
      { title: 'Watch', url: '/watch', type: 'watch', hideOnLiteSite: false },
      {
        title: 'Listen',
        url: '/listen',
        type: 'listen',
        hideOnLiteSite: false,
      },
    ];

    const navigationComponent = (
      <ServiceContext.Provider value={{ navigation: mockNavigation, ...rest }}>
        <Navigation navItems={mockNavigation} />
      </ServiceContext.Provider>
    );

    const { queryAllByText } = render(navigationComponent, {
      bbcOrigin: 'https://www.test.bbc.co.uk',
      id: 'c0000000000o',
      isAmp: false,
      pageType: ARTICLE_PAGE,
      service: 'news',
      statusCode: 200,
      pathname: '/news',
      isLite: false,
    });

    expect(queryAllByText('Watch')[0]).toBeVisible();
    expect(queryAllByText('Listen')[0]).toBeVisible();
  });

  describe('View and click tracking', () => {
    afterEach(() => {
      jest.clearAllMocks();
    });

    const mockNavigation = [
      { title: 'Home', url: '/home' },
      { title: 'News', url: '/news' },
      { title: 'Sport', url: '/sport' },
    ];

    it('should call the view tracking hook for both scrollable navigation and dropdown navigation', () => {
      const viewTrackerSpy = jest.spyOn(viewTracking, 'default');
      render(<Navigation navItems={mockNavigation} />);

      expect(viewTrackerSpy).toHaveBeenCalledWith({
        componentName: 'scrollable-navigation',
      });
      expect(viewTrackerSpy).toHaveBeenCalledWith({
        componentName: 'dropdown-navigation',
      });
    });

    it('configures click tracking for the sticky navigation experiment', () => {
      const clickTrackerSpy = jest.spyOn(clickTracking, 'default');

      render(<Navigation navItems={mockNavigation} />);

      expect(clickTrackerSpy).toHaveBeenCalledWith({
        componentName: 'navigation',
        optimizelyComponentName: 'navigation',
      });
    });

    it('should call the click tracking hook when scrollable navigation is clicked', () => {
      const clickTrackerSpy = jest.spyOn(clickTracking, 'default');
      const { getByRole } = render(<Navigation navItems={mockNavigation} />);

      fireEvent.click(getByRole('link', { name: 'Home' }));

      expect(clickTrackerSpy).toHaveBeenCalledWith({
        componentName: 'scrollable-navigation',
        optimizelyComponentName: 'navigation',
      });
    });
  });

  describe('Page-type navigation attribution', () => {
    const commonProps = {
      bbcOrigin: 'https://www.test.bbc.co.uk',
      id: 'c0000000000o',
      isAmp: false,
      statusCode: 200,
      service: 'news' as const,
    };

    const navItemsWithWatch = [
      { title: 'Home', url: '/hausa' },
      { title: 'Watch', url: '/hausa/bbc_hausa_tv', type: 'watch' },
      {
        title: 'Listen',
        url: '/hausa/bbc_hausa_radio/liveradio',
        type: 'listen',
      },
    ];

    const navItemsWithSubItemWatch = [
      { title: 'Home', url: '/hausa' },
      {
        title: 'Watch',
        url: '/hausa/watch',
        subItems: [{ title: 'Live TV', url: '/hausa/watch/bbc_hausa_tv/live' }],
      },
      { title: 'Listen', url: '/hausa/bbc_hausa_radio/liveradio' },
    ];

    const navItemsWithSubItemsOnHome = [
      {
        title: 'Home',
        url: '/hausa',
        subItems: [{ title: 'Health', url: '/hausa/topics/c0000000000t' }],
      },
      { title: 'Watch', url: '/hausa/bbc_hausa_tv' },
      { title: 'Listen', url: '/hausa/bbc_hausa_radio/liveradio' },
    ];

    const navItemsWithoutWatchOrListen = [{ title: 'Home', url: '/news' }];

    it('highlights Home for an article page with no URL match', () => {
      const { container } = render(
        <Navigation navItems={navItemsWithoutWatchOrListen} />,
        {
          ...commonProps,
          pageType: ARTICLE_PAGE,
          pathname: '/news/articles/c0000000000o',
        },
      );
      const activeLink = container.querySelector('[data-active="true"]');
      expect(activeLink).toHaveAttribute('href', '/news');
      expect(activeLink).not.toHaveAttribute('aria-labelledby');
      expect(activeLink).not.toHaveAttribute('aria-current');
    });

    it('highlights Home for an article page with no primaryMediaType, even with Watch/Listen nav items', () => {
      const { container } = render(
        <Navigation navItems={navItemsWithWatch} />,
        {
          ...commonProps,
          pageType: ARTICLE_PAGE,
          pathname: '/hausa/articles/c1234567890t',
        },
      );
      const activeLink = container.querySelector('[data-active="true"]');
      expect(activeLink).toHaveAttribute('href', '/hausa');
      expect(activeLink).not.toHaveAttribute('aria-labelledby');
      expect(activeLink).not.toHaveAttribute('aria-current');
    });

    it('highlights Listen nav item for an article page with audio primaryMediaType', () => {
      const { container } = render(
        <Navigation navItems={navItemsWithWatch} primaryMediaType="audio" />,
        {
          ...commonProps,
          pageType: ARTICLE_PAGE,
          pathname: '/hausa/articles/c1234567890t',
        },
      );
      const activeLink = container.querySelector('[data-active="true"]');
      expect(activeLink).toHaveAttribute(
        'href',
        '/hausa/bbc_hausa_radio/liveradio',
      );
      expect(activeLink).toHaveAttribute('aria-labelledby');
      expect(activeLink).toHaveAttribute('aria-current', 'page');
    });

    it('highlights Watch nav item for an article page with video primaryMediaType', () => {
      const { container } = render(
        <Navigation navItems={navItemsWithWatch} primaryMediaType="video" />,
        {
          ...commonProps,
          pageType: ARTICLE_PAGE,
          pathname: '/hausa/articles/c1234567890t',
        },
      );
      const activeLink = container.querySelector('[data-active="true"]');
      expect(activeLink).toHaveAttribute('href', '/hausa/bbc_hausa_tv');
      expect(activeLink).toHaveAttribute('aria-labelledby');
      expect(activeLink).toHaveAttribute('aria-current', 'page');
    });

    it('falls back to Home for an article page with audio primaryMediaType when no Listen nav item exists', () => {
      const { container } = render(
        <Navigation
          navItems={navItemsWithoutWatchOrListen}
          primaryMediaType="audio"
        />,
        {
          ...commonProps,
          pageType: ARTICLE_PAGE,
          pathname: '/news/articles/c0000000000o',
        },
      );
      const activeLink = container.querySelector('[data-active="true"]');
      expect(activeLink).toHaveAttribute('href', '/news');
      expect(activeLink).not.toHaveAttribute('aria-labelledby');
      expect(activeLink).not.toHaveAttribute('aria-current');
    });

    it('highlights Home for a topic page with no URL match', () => {
      const { container } = render(
        <Navigation navItems={navItemsWithoutWatchOrListen} />,
        {
          ...commonProps,
          pageType: TOPIC_PAGE,
          pathname: '/news/topics/c0000000000t',
        },
      );
      const activeLink = container.querySelector('[data-active="true"]');
      expect(activeLink).toHaveAttribute('href', '/news');
      expect(activeLink).not.toHaveAttribute('aria-labelledby');
      expect(activeLink).not.toHaveAttribute('aria-current');
    });

    it('highlights Home for a topic page nested under Home as a subItem, without announcing current page', () => {
      const { container } = render(
        <Navigation navItems={navItemsWithSubItemsOnHome} />,
        {
          ...commonProps,
          pageType: TOPIC_PAGE,
          pathname: '/hausa/topics/c0000000000t',
        },
      );
      const activeLink = container.querySelector('[data-active="true"]');
      expect(activeLink).toHaveAttribute('href', '/hausa');
      expect(activeLink).not.toHaveAttribute('aria-labelledby');
      expect(activeLink).not.toHaveAttribute('aria-current');
    });

    it('highlights Watch nav item for a tv page type', () => {
      const { container } = render(
        <Navigation navItems={navItemsWithWatch} />,
        {
          ...commonProps,
          pageType: TV_PAGE,
          pathname: '/hausa/bbc_hausa_tv/tv/w172yjj83ptptnj',
        },
      );
      const activeLink = container.querySelector('[data-active="true"]');
      expect(activeLink).toHaveAttribute('href', '/hausa/bbc_hausa_tv');
      expect(activeLink).toHaveAttribute('aria-labelledby');
      expect(activeLink).toHaveAttribute('aria-current', 'page');
    });

    it('highlights Watch nav item for a liveTV page type via a matching subItem URL', () => {
      const { container } = render(
        <Navigation navItems={navItemsWithSubItemWatch} />,
        {
          ...commonProps,
          pageType: LIVE_TV_PAGE,
          pathname: '/hausa/watch/bbc_hausa_tv/live',
        },
      );
      const activeLink = container.querySelector('[data-active="true"]');
      expect(activeLink).toHaveAttribute('href', '/hausa/watch');
      expect(activeLink).toHaveAttribute('aria-labelledby');
      expect(activeLink).toHaveAttribute('aria-current', 'page');
    });

    it('highlights Watch nav item for a liveTV page type with no URL match', () => {
      const { container } = render(
        <Navigation navItems={navItemsWithWatch} />,
        {
          ...commonProps,
          pageType: LIVE_TV_PAGE,
          pathname: '/hausa/live-tv-page-not-in-nav',
        },
      );
      const activeLink = container.querySelector('[data-active="true"]');
      expect(activeLink).toHaveAttribute('href', '/hausa/bbc_hausa_tv');
      expect(activeLink).toHaveAttribute('aria-labelledby');
      expect(activeLink).toHaveAttribute('aria-current', 'page');
    });

    it('falls back to Home for a liveTV page type when no Watch nav item exists', () => {
      const { container } = render(
        <Navigation navItems={navItemsWithoutWatchOrListen} />,
        {
          ...commonProps,
          pageType: LIVE_TV_PAGE,
          pathname: '/news/bbc_news_tv/tv/live',
        },
      );
      const activeLink = container.querySelector('[data-active="true"]');
      expect(activeLink).toHaveAttribute('href', '/news');
      expect(activeLink).not.toHaveAttribute('aria-labelledby');
      expect(activeLink).not.toHaveAttribute('aria-current');
    });

    it('highlights Watch nav item for a mediaArticle page type', () => {
      const { container } = render(
        <Navigation navItems={navItemsWithWatch} primaryMediaType="video" />,
        {
          ...commonProps,
          pageType: MEDIA_ARTICLE_PAGE,
          pathname: '/hausa/articles/c1234567890t',
        },
      );
      const activeLink = container.querySelector('[data-active="true"]');
      expect(activeLink).toHaveAttribute('href', '/hausa/bbc_hausa_tv');
      expect(activeLink).toHaveAttribute('aria-labelledby');
      expect(activeLink).toHaveAttribute('aria-current', 'page');
    });

    it('falls back to Home for a video mediaArticle page type when no Watch nav item exists', () => {
      const { container } = render(
        <Navigation
          navItems={navItemsWithoutWatchOrListen}
          primaryMediaType="video"
        />,
        {
          ...commonProps,
          pageType: MEDIA_ARTICLE_PAGE,
          pathname: '/hausa/articles/c1234567890t',
        },
      );
      const activeLink = container.querySelector('[data-active="true"]');
      expect(activeLink).toHaveAttribute('href', '/news');
      expect(activeLink).not.toHaveAttribute('aria-labelledby');
      expect(activeLink).not.toHaveAttribute('aria-current');
    });

    it('highlights Listen nav item for an audio mediaArticle page type', () => {
      const { container } = render(
        <Navigation navItems={navItemsWithWatch} primaryMediaType="audio" />,
        {
          ...commonProps,
          pageType: MEDIA_ARTICLE_PAGE,
          pathname: '/hausa/articles/c1234567890t',
        },
      );
      const activeLink = container.querySelector('[data-active="true"]');
      expect(activeLink).toHaveAttribute(
        'href',
        '/hausa/bbc_hausa_radio/liveradio',
      );
      expect(activeLink).toHaveAttribute('aria-labelledby');
      expect(activeLink).toHaveAttribute('aria-current', 'page');
    });

    it('falls back to Home for an audio mediaArticle page type when no Listen nav item exists', () => {
      const { container } = render(
        <Navigation
          navItems={navItemsWithoutWatchOrListen}
          primaryMediaType="audio"
        />,
        {
          ...commonProps,
          pageType: MEDIA_ARTICLE_PAGE,
          pathname: '/hausa/articles/c1234567890t',
        },
      );
      const activeLink = container.querySelector('[data-active="true"]');
      expect(activeLink).toHaveAttribute('href', '/news');
      expect(activeLink).not.toHaveAttribute('aria-labelledby');
      expect(activeLink).not.toHaveAttribute('aria-current');
    });

    it('highlights Listen nav item for an audio page type', () => {
      const { container } = render(
        <Navigation navItems={navItemsWithWatch} />,
        {
          ...commonProps,
          pageType: AUDIO_PAGE,
          pathname: '/hausa/bbc_hausa_radio/audio/w3ct5yzk',
        },
      );
      const activeLink = container.querySelector('[data-active="true"]');
      expect(activeLink).toHaveAttribute(
        'href',
        '/hausa/bbc_hausa_radio/liveradio',
      );
      expect(activeLink).toHaveAttribute('aria-labelledby');
      expect(activeLink).toHaveAttribute('aria-current', 'page');
    });

    it('highlights Listen nav item for a liveRadio page type via a matching URL', () => {
      const { container } = render(
        <Navigation navItems={navItemsWithWatch} />,
        {
          ...commonProps,
          pageType: LIVE_RADIO_PAGE,
          pathname: '/hausa/bbc_hausa_radio/liveradio',
        },
      );
      const activeLink = container.querySelector('[data-active="true"]');
      expect(activeLink).toHaveAttribute(
        'href',
        '/hausa/bbc_hausa_radio/liveradio',
      );
      expect(activeLink).toHaveAttribute('aria-labelledby');
      expect(activeLink).toHaveAttribute('aria-current', 'page');
    });

    it('highlights Listen nav item for a liveRadio page type with no URL match', () => {
      const { container } = render(
        <Navigation navItems={navItemsWithWatch} />,
        {
          ...commonProps,
          pageType: LIVE_RADIO_PAGE,
          pathname: '/hausa/live-radio-page-not-in-nav',
        },
      );
      const activeLink = container.querySelector('[data-active="true"]');
      expect(activeLink).toHaveAttribute(
        'href',
        '/hausa/bbc_hausa_radio/liveradio',
      );
      expect(activeLink).toHaveAttribute('aria-labelledby');
      expect(activeLink).toHaveAttribute('aria-current', 'page');
    });

    it('falls back to Home when on a tv page but no Watch nav item exists', () => {
      const { container } = render(
        <Navigation navItems={navItemsWithoutWatchOrListen} />,
        {
          ...commonProps,
          pageType: TV_PAGE,
          pathname: '/news/bbc_news_tv/tv/w172xyz',
        },
      );
      const activeLink = container.querySelector('[data-active="true"]');
      expect(activeLink).toHaveAttribute('href', '/news');
      expect(activeLink).not.toHaveAttribute('aria-labelledby');
      expect(activeLink).not.toHaveAttribute('aria-current');
    });

    it('falls back to Home when on an audio page but no Listen nav item exists', () => {
      const { container } = render(
        <Navigation navItems={navItemsWithoutWatchOrListen} />,
        {
          ...commonProps,
          pageType: LIVE_RADIO_PAGE,
          pathname: '/news/bbc_news_radio/liveradio',
        },
      );
      const activeLink = container.querySelector('[data-active="true"]');
      expect(activeLink).toHaveAttribute('href', '/news');
      expect(activeLink).not.toHaveAttribute('aria-labelledby');
      expect(activeLink).not.toHaveAttribute('aria-current');
    });

    it('announces Home when on a HOME_PAGE type at the home URL', () => {
      const { container } = render(
        <Navigation navItems={navItemsWithWatch} />,
        {
          ...commonProps,
          pageType: HOME_PAGE,
          pathname: '/hausa',
        },
      );
      const activeLink = container.querySelector('[data-active="true"]');
      expect(activeLink).toHaveAttribute('href', '/hausa');
      expect(activeLink).toHaveAttribute('aria-labelledby');
      expect(activeLink).toHaveAttribute('aria-current', 'page');
      expect(container).toMatchSnapshot();
    });

    it('announces Home when URL directly matches Home nav item (direct match takes precedence)', () => {
      const { container } = render(
        <Navigation navItems={navItemsWithWatch} />,
        {
          ...commonProps,
          pageType: ARTICLE_PAGE,
          pathname: '/hausa',
        },
      );
      const activeLink = container.querySelector('[data-active="true"]');
      expect(activeLink).toHaveAttribute('href', '/hausa');
      expect(activeLink).toHaveAttribute('aria-labelledby');
      expect(activeLink).toHaveAttribute('aria-current', 'page');
    });

    it('announces Watch when URL directly matches Watch nav item (non-TV page type)', () => {
      const { container } = render(
        <Navigation navItems={navItemsWithWatch} />,
        {
          ...commonProps,
          pageType: ARTICLE_PAGE,
          pathname: '/hausa/bbc_hausa_tv',
        },
      );
      const activeLink = container.querySelector('[data-active="true"]');
      expect(activeLink).toHaveAttribute('href', '/hausa/bbc_hausa_tv');
      expect(activeLink).toHaveAttribute('aria-labelledby');
      expect(activeLink).toHaveAttribute('aria-current', 'page');
    });

    it('announces Listen when URL directly matches Listen nav item (non-audio page type)', () => {
      const { container } = render(
        <Navigation navItems={navItemsWithWatch} />,
        {
          ...commonProps,
          pageType: ARTICLE_PAGE,
          pathname: '/hausa/bbc_hausa_radio/liveradio',
        },
      );
      const activeLink = container.querySelector('[data-active="true"]');
      expect(activeLink).toHaveAttribute(
        'href',
        '/hausa/bbc_hausa_radio/liveradio',
      );
      expect(activeLink).toHaveAttribute('aria-labelledby');
      expect(activeLink).toHaveAttribute('aria-current', 'page');
    });

    it('highlights dropdown item when URL matches a nested topic subItem on Home', () => {
      const { container } = render(
        <Navigation navItems={navItemsWithSubItemsOnHome} />,
        {
          ...commonProps,
          pageType: TOPIC_PAGE,
          pathname: '/hausa/topics/c0000000000t',
        },
      );
      // Check that the top-level Home is active in scrollable nav
      const activeLink = container.querySelector('[data-active="true"]');
      expect(activeLink).toHaveAttribute('href', '/hausa');

      // Verify the active state has no announcement for Home with subItem match
      expect(activeLink).not.toHaveAttribute('aria-labelledby');
      expect(activeLink).not.toHaveAttribute('aria-current');

      // Check snapshot to verify dropdown nav structure shows the matching subItem
      expect(container).toMatchSnapshot();
    });
  });

  describe('AMP + Lite + Watch/Listen filtering', () => {
    const commonProps = {
      bbcOrigin: 'https://www.test.bbc.co.uk',
      id: 'c0000000000o',
      statusCode: 200,
      service: 'news' as const,
    };

    const navItemsWithWatch = [
      { title: 'Home', url: '/news' },
      { title: 'Watch', url: '/news/watch', type: 'watch' },
      { title: 'Listen', url: '/news/listen', type: 'listen' },
    ];

    it('should not render Watch/Listen items on AMP Lite site', () => {
      const { queryByText, queryAllByText } = render(
        <Navigation navItems={navItemsWithWatch} />,
        {
          ...commonProps,
          isAmp: true,
          isLite: true,
          pageType: ARTICLE_PAGE,
          pathname: '/news/article',
        },
      );

      expect(queryByText('Watch')).not.toBeInTheDocument();
      expect(queryByText('Listen')).not.toBeInTheDocument();
      expect(queryAllByText('Home').length).toBeGreaterThan(0);
    });

    it('should render Watch/Listen items on AMP non-Lite site', () => {
      const { queryAllByText } = render(
        <Navigation navItems={navItemsWithWatch} />,
        {
          ...commonProps,
          isAmp: true,
          isLite: false,
          pageType: ARTICLE_PAGE,
          pathname: '/news/article',
        },
      );

      expect(queryAllByText('Watch')[0]).toBeInTheDocument();
      expect(queryAllByText('Listen')[0]).toBeInTheDocument();
    });
  });

  describe('Other type values handling', () => {
    it('should render items with other type values (not watch/listen) as regular nav items', () => {
      const navItemsWithCustomTypes = [
        { title: 'Home', url: '/home' },
        { title: 'Section A', url: '/section-a', type: 'nothing' },
        { title: 'Section B', url: '/section-b', type: 'non-lite' },
        { title: 'Section C', url: '/section-c', type: 'featured' },
      ];

      const { queryAllByText } = render(
        <Navigation navItems={navItemsWithCustomTypes} />,
        {
          bbcOrigin: 'https://www.test.bbc.co.uk',
          id: 'c0000000000o',
          isAmp: false,
          isLite: false,
          pageType: ARTICLE_PAGE,
          service: 'news',
          statusCode: 200,
          pathname: '/section-a',
        },
      );

      expect(queryAllByText('Section A')[0]).toBeInTheDocument();
      expect(queryAllByText('Section B')[0]).toBeInTheDocument();
      expect(queryAllByText('Section C')[0]).toBeInTheDocument();
    });

    it('should not filter other type items (type: nothing, non-lite) on Lite site, only watch/listen', () => {
      const navItemsWithCustomTypes = [
        { title: 'Home', url: '/home' },
        { title: 'Section A', url: '/section-a', type: 'nothing' },
        { title: 'Watch', url: '/watch', type: 'watch' },
        { title: 'Listen', url: '/listen', type: 'listen' },
      ];

      const { queryByText, queryAllByText } = render(
        <Navigation navItems={navItemsWithCustomTypes} />,
        {
          bbcOrigin: 'https://www.test.bbc.co.uk',
          id: 'c0000000000o',
          isAmp: false,
          isLite: true,
          pageType: ARTICLE_PAGE,
          service: 'news',
          statusCode: 200,
          pathname: '/section-a',
        },
      );

      expect(queryAllByText('Section A')[0]).toBeInTheDocument();
      expect(queryByText('Watch')).not.toBeInTheDocument();
      expect(queryByText('Listen')).not.toBeInTheDocument();
    });
  });

  describe('Home subItem match announcement precedence', () => {
    const commonProps = {
      bbcOrigin: 'https://www.test.bbc.co.uk',
      id: 'c0000000000o',
      isAmp: false,
      statusCode: 200,
      service: 'news' as const,
    };

    it('should not announce Home when subItem (topic) matches on Lite, only highlight', () => {
      const navItemsWithHomeTopics = [
        {
          title: 'Home',
          url: '/news',
          subItems: [
            { title: 'News Topics', url: '/news/topics/c0000000001' },
            { title: 'World', url: '/news/topics/c0000000002' },
          ],
        },
        { title: 'Sport', url: '/news/sport' },
      ];

      const { container } = render(
        <Navigation navItems={navItemsWithHomeTopics} />,
        {
          ...commonProps,
          pageType: TOPIC_PAGE,
          pathname: '/news/topics/c0000000001',
          isLite: false,
        },
      );

      const activeLink = container.querySelector('[data-active="true"]');
      expect(activeLink).toHaveAttribute('href', '/news');
      expect(activeLink).not.toHaveAttribute('aria-current');
      expect(activeLink).not.toHaveAttribute('aria-labelledby');
    });

    it('should announce Watch when subItem matches under Watch (not Home)', () => {
      const navItemsWithWatchSubItems = [
        {
          title: 'Home',
          url: '/news',
          subItems: [{ title: 'Home Topics', url: '/news/topics/home' }],
        },
        {
          title: 'Watch',
          url: '/news/watch',
          type: 'watch',
          subItems: [{ title: 'Live TV', url: '/news/watch/live' }],
        },
      ];

      const { container } = render(
        <Navigation navItems={navItemsWithWatchSubItems} />,
        {
          ...commonProps,
          pageType: TV_PAGE,
          pathname: '/news/watch/live',
        },
      );

      const activeLink = container.querySelector('[data-active="true"]');
      expect(activeLink).toHaveAttribute('href', '/news/watch');
      expect(activeLink).toHaveAttribute('aria-current', 'page');
      expect(activeLink).toHaveAttribute('aria-labelledby');
    });

    it('should announce Listen when subItem matches under Listen (not Home)', () => {
      const navItemsWithListenSubItems = [
        {
          title: 'Home',
          url: '/news',
          subItems: [{ title: 'Home Topics', url: '/news/topics/home' }],
        },
        {
          title: 'Listen',
          url: '/news/listen',
          type: 'listen',
          subItems: [{ title: 'Live Radio', url: '/news/listen/live' }],
        },
      ];

      const { container } = render(
        <Navigation navItems={navItemsWithListenSubItems} />,
        {
          ...commonProps,
          pageType: LIVE_RADIO_PAGE,
          pathname: '/news/listen/live',
        },
      );

      const activeLink = container.querySelector('[data-active="true"]');
      expect(activeLink).toHaveAttribute('href', '/news/listen');
      expect(activeLink).toHaveAttribute('aria-current', 'page');
      expect(activeLink).toHaveAttribute('aria-labelledby');
    });
  });

  describe('Language Navigation', () => {
    it('should render LanguageNavigation for WS service in all environment', async () => {
      const { getByTestId } = await act(async () =>
        render(<LanguageNavigation />, {
          bbcOrigin: 'https://www.test.bbc.co.uk',
          id: 'c0000000000o',
          isAmp: false,
          pageType: HOME_PAGE,
          service: 'ws',
          statusCode: 200,
          pathname: '/ws/languages',
        }),
      );

      expect(getByTestId('collapsible-nav')).toBeInTheDocument();
    });
  });
});
