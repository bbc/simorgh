/* eslint-disable no-console */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-static-element-interactions */
import { createContext } from 'react';
import { OptimizelyProvider } from '@optimizely/react-sdk';
import userEvent from '@testing-library/user-event';
import {
  ARTICLE_PAGE,
  LIVE_PAGE,
  STORY_PAGE,
} from '#app/routes/utils/pageTypes';
import constructReverbUrl from '#app/lib/analyticsUtils/staticATITracking/constructReverbUrl';
import dispatchViewabilityEvent from '#app/components/ATIAnalytics/resonance/dispatchResonanceEvent';
import { hasEnrolled } from '#app/components/LivePagePromoExperiment/enrollment';
import getEngagementEvents from '#app/contexts/AppOptimizelyProvider/engagementTracking';

import useOptimizelyVariation from '../useOptimizelyVariation';
import useCombinedClickTrackerHandler from '../useCombinedClickTrackerHandler';
import {
  AllTheProviders,
  render,
  renderHook,
  act,
  createEvent,
  fireEvent,
  waitFor,
} from '../../components/react-testing-library-with-providers';
import pidginData from './fixtureData/tori-51745682.json';
import useClickTrackerHandler from '.';

let mockServiceContextValue = {
  atiAnalyticsProducerId: '70',
  atiAnalyticsProducerName: 'PIDGIN',
  service: 'pidgin',
};

jest.mock('../useOptimizelyVariation', () => {
  const actual = jest.requireActual('../useOptimizelyVariation');

  return {
    __esModule: true,
    ...actual,
    default: jest.fn(actual.default),
  };
});

jest.mock('../../contexts/ServiceContext', () => {
  const serviceContext = createContext({
    atiAnalyticsProducerId: '70',
    atiAnalyticsProducerName: 'PIDGIN',
    service: 'pidgin',
  });

  return {
    __esModule: true,
    ServiceContext: serviceContext,
    ServiceContextProvider: ({ children }) => (
      <serviceContext.Provider value={mockServiceContextValue}>
        {children}
      </serviceContext.Provider>
    ),
  };
});

jest.mock('#app/components/ATIAnalytics/resonance/dispatchResonanceEvent', () =>
  jest.fn(),
);

jest.mock('#app/components/LivePagePromoExperiment/enrollment', () => ({
  hasEnrolled: jest.fn(),
}));

const windowLocationAssignSpy = jest.spyOn(window.location, 'assign');

const { error } = console;

const urlToObject = url => {
  const { origin, pathname, searchParams } = new URL(url);

  return {
    origin,
    pathname,
    searchParams: Object.fromEntries(searchParams),
  };
};

const eventTrackingData = {
  componentName: 'brand',
  format: 'CHD=promo::2',
};

const defaultToggles = {
  eventTracking: {
    enabled: true,
  },
};

const reverbMock = {
  isReady: jest.fn(),
  initialise: jest.fn(() => Promise.resolve()),
  viewEvent: jest.fn(),
  userActionEvent: jest.fn(),
};

const defaultOptimizely = {
  track: jest.fn(),
  close: jest.fn(),
  user: { attributes: { foo: 'bar' }, id: 'test' },
};

const createWrapper =
  pageMetadata =>
  ({ children }) => (
    <AllTheProviders
      bbcOrigin="https://www.test.bbc.com"
      pageData={pidginData}
      pageMetadata={pageMetadata}
      pageType={STORY_PAGE}
      isAmp={false}
      service="pidgin"
      pathname="/pidgin/tori-51745682"
      toggles={defaultToggles}
    >
      {children}
    </AllTheProviders>
  );

const wrapper = createWrapper();
const trackingWrapper = createWrapper({
  atiAnalytics: pidginData.metadata.atiAnalytics,
  type: pidginData.metadata.type,
});

const TestComponent = ({ hookProps }) => {
  const handleClick = useClickTrackerHandler(hookProps);

  return (
    <div data-testid="test-component" {...handleClick}>
      <a href="https://bbc.com/pidgin">Link</a>
      <button type="button">Button</button>
    </div>
  );
};

const TestComponentSingleLink = ({
  hookProps,
  href = 'https://bbc.com/pidgin',
}) => {
  const handleClick = useClickTrackerHandler(hookProps);

  return (
    <div data-testid="test-component">
      <a href={href} {...handleClick}>
        Link
      </a>
    </div>
  );
};

const TestCombinedLink = ({
  hookProps,
  href = 'https://bbc.com/mundo/live/test',
}) => {
  const handleClick = useCombinedClickTrackerHandler({ block: hookProps });

  return (
    <a href={href} {...handleClick}>
      <span>Live link</span>
    </a>
  );
};

jest.mock('#app/lib/utilities/getUUID', () =>
  jest.fn().mockImplementation(() => '12345678-abcd-1fed-0123-a1b2c3d4e5f6'),
);

beforeEach(() => {
  jest.clearAllMocks();
  console.error = jest.fn();

  useOptimizelyVariation.mockReturnValue(null);
  mockServiceContextValue = {
    atiAnalyticsProducerId: '70',
    atiAnalyticsProducerName: 'PIDGIN',
    service: 'pidgin',
  };
});

afterEach(() => {
  console.error = error;
});

describe('useClickTrackerHandler', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Click tracking - Reverb', () => {
    beforeEach(() => {
      mockServiceContextValue = {
        atiAnalyticsProducerId: '70',
        atiAnalyticsProducerName: 'PIDGIN',
        service: 'pidgin',
      };

      // eslint-disable-next-line no-underscore-dangle
      window.__reverb = {
        __reverbLoadedPromise: Promise.resolve(reverbMock),
      };
    });

    it.each([
      {
        title: 'should trigger a beacon for a click event',
        trackingData: { ...eventTrackingData },
        expectedItemEvent: {
          link: 'https://www.bbc.com/pidgin/articles/c93gd1yxng1o',
          name: 'brand',
        },
      },
      {
        title: 'should trigger a beacon for an item level click event',
        trackingData: {
          ...eventTrackingData,
          componentName: 'portrait-video',
          itemTracker: {
            type: 'portrait-video-promo',
            text: 'Rollercoaster facts... while riding a rollercoaster',
            position: 1,
            duration: 73000,
            resourceId: 'test-resource-id',
          },
        },
        expectedItemEvent: {
          duration: 73000,
          link: 'https://www.bbc.com/pidgin/articles/c93gd1yxng1o',
          name: 'portrait-video',
          position: 1,
          resource_id: 'test-resource-id',
          text: 'Rollercoaster facts... while riding a rollercoaster',
          type: 'portrait-video-promo',
        },
      },
    ])('$title', async ({ trackingData, expectedItemEvent }) => {
      const {
        metadata: { atiAnalytics, type },
      } = pidginData;

      const TestLink = () => {
        const { onClick: handleClick } = useClickTrackerHandler(trackingData);

        return (
          <div>
            <a
              href="https://www.bbc.com/pidgin/articles/c93gd1yxng1o"
              onClick={handleClick}
            >
              Link
            </a>
          </div>
        );
      };

      const { getByText } = render(<TestLink />, {
        pageMetadata: { atiAnalytics, type },
        pageData: pidginData,
        pageType: STORY_PAGE,
        pathname: '/pidgin',
        service: 'pidgin',
        toggles: defaultToggles,
      });

      await act(() => userEvent.click(getByText('Link')));

      expect(reverbMock.userActionEvent).toHaveBeenCalledTimes(1);
      expect(reverbMock.userActionEvent).toHaveBeenCalledWith(
        'viewability',
        '',
        {
          event: { action: 'select', category: 'viewability' },
          group: { name: 'article-sty', type: trackingData.componentName },
          item: expectedItemEvent,
        },
        undefined,
        undefined,
        true,
      );
    });

    it('should return a function', () => {
      const { result } = renderHook(
        () => useClickTrackerHandler(eventTrackingData),
        {
          wrapper,
        },
      );

      const { onClick } = result.current;

      expect(onClick).toBeInstanceOf(Function);
    });

    it('sends one onward journey event for an enrolled live promo click', () => {
      mockServiceContextValue = {
        ...mockServiceContextValue,
        service: 'hausa',
      };
      hasEnrolled.mockReturnValue(true);
      const {
        metadata: { atiAnalytics, type },
      } = pidginData;
      const { getByTestId } = render(
        <OptimizelyProvider optimizely={defaultOptimizely} isServerSide>
          <TestComponent
            hookProps={{
              componentName: 'top-bar-live-promo',
              experimentName: 'newswb_ws_contextual_live_promo',
              experimentVariant: 'variant',
              sendOptimizelyEvents: true,
              optimizelyComponentName: 'live-promo',
            }}
          />
        </OptimizelyProvider>,
        {
          pageMetadata: { atiAnalytics, type },
          pageData: pidginData,
          pageType: STORY_PAGE,
          pathname: '/hausa',
          service: 'hausa',
          toggles: defaultToggles,
        },
      );

      fireEvent.click(getByTestId('test-component'));

      expect(defaultOptimizely.track).toHaveBeenCalledTimes(2);
      expect(defaultOptimizely.track).toHaveBeenCalledWith(
        'live-promo-clicks',
        defaultOptimizely.user.id,
        defaultOptimizely.user.attributes,
      );
      expect(defaultOptimizely.track).toHaveBeenCalledWith(
        'oj_clicks',
        defaultOptimizely.user.id,
        defaultOptimizely.user.attributes,
      );
    });

    it('flushes an enrolled Top Stories click before navigating from nested link content', async () => {
      mockServiceContextValue = {
        ...mockServiceContextValue,
        service: 'hausa',
      };
      hasEnrolled.mockReturnValue(true);
      let finishFlush;
      defaultOptimizely.close.mockImplementationOnce(
        () =>
          new Promise(resolve => {
            finishFlush = resolve;
          }),
      );
      const {
        metadata: { atiAnalytics, type },
      } = pidginData;
      const { getByText } = render(
        <OptimizelyProvider optimizely={defaultOptimizely} isServerSide>
          <TestCombinedLink hookProps={{ componentName: 'top-stories' }} />
        </OptimizelyProvider>,
        {
          pageMetadata: { atiAnalytics, type },
          pageData: pidginData,
          pageType: STORY_PAGE,
          pathname: '/hausa',
          service: 'hausa',
          toggles: defaultToggles,
        },
      );

      fireEvent.click(getByText('Live link'));

      expect(defaultOptimizely.track).toHaveBeenCalledWith(
        'oj_clicks',
        defaultOptimizely.user.id,
        defaultOptimizely.user.attributes,
      );
      await waitFor(() =>
        expect(defaultOptimizely.close).toHaveBeenCalledTimes(1),
      );
      expect(windowLocationAssignSpy).not.toHaveBeenCalled();
      await act(async () => finishFlush());
      expect(windowLocationAssignSpy).toHaveBeenCalledWith(
        'https://bbc.com/mundo/live/test',
      );
    });

    it.each([
      ['control', 'top-stories'],
      ['variant', 'top-stories'],
      ['variant', 'top-bar-live-promo'],
    ])(
      'counts consecutive OJ clicks to the same destination for %s / %s',
      async (experimentVariant, componentName) => {
        mockServiceContextValue = {
          ...mockServiceContextValue,
          service: 'hausa',
        };
        hasEnrolled.mockReturnValue(true);
        const { getByRole } = render(
          <OptimizelyProvider optimizely={defaultOptimizely} isServerSide>
            <TestComponentSingleLink
              hookProps={{
                componentName,
                experimentName: 'newswb_ws_contextual_live_promo',
                experimentVariant,
                sendOptimizelyEvents: true,
                preventNavigation: true,
              }}
            />
          </OptimizelyProvider>,
          {
            pageMetadata: {
              atiAnalytics: pidginData.metadata.atiAnalytics,
              type: STORY_PAGE,
            },
            pageData: pidginData,
            pageType: STORY_PAGE,
            service: 'hausa',
            toggles: defaultToggles,
          },
        );

        await act(() => userEvent.click(getByRole('link')));
        await act(() => userEvent.click(getByRole('link')));

        expect(
          defaultOptimizely.track.mock.calls.filter(
            ([name]) => name === 'oj_clicks',
          ),
        ).toEqual([
          [
            'oj_clicks',
            defaultOptimizely.user.id,
            defaultOptimizely.user.attributes,
          ],
          [
            'oj_clicks',
            defaultOptimizely.user.id,
            defaultOptimizely.user.attributes,
          ],
        ]);
        expect(reverbMock.userActionEvent).toHaveBeenCalledTimes(2);
      },
    );

    it('does not double-count repeated OJ clicks bubbling through a tracked parent', async () => {
      mockServiceContextValue = {
        ...mockServiceContextValue,
        service: 'hausa',
      };
      hasEnrolled.mockReturnValue(true);
      const NestedOj = () => {
        const parentTracker = useClickTrackerHandler({
          componentName: 'related-content',
          preventNavigation: true,
        });
        return (
          <div {...parentTracker}>
            <TestComponentSingleLink
              hookProps={{
                componentName: 'top-stories',
                preventNavigation: true,
              }}
            />
          </div>
        );
      };
      const { getByRole } = render(
        <OptimizelyProvider optimizely={defaultOptimizely} isServerSide>
          <NestedOj />
        </OptimizelyProvider>,
        {
          pageMetadata: {
            atiAnalytics: pidginData.metadata.atiAnalytics,
            type: STORY_PAGE,
          },
          pageData: pidginData,
          pageType: STORY_PAGE,
          service: 'hausa',
          toggles: defaultToggles,
        },
      );

      await act(() => userEvent.click(getByRole('link')));
      await act(() => userEvent.click(getByRole('link')));

      expect(defaultOptimizely.track).toHaveBeenCalledTimes(2);
      expect(defaultOptimizely.track).toHaveBeenNthCalledWith(
        1,
        'oj_clicks',
        defaultOptimizely.user.id,
        defaultOptimizely.user.attributes,
      );
      expect(defaultOptimizely.track).toHaveBeenNthCalledWith(
        2,
        'oj_clicks',
        defaultOptimizely.user.id,
        defaultOptimizely.user.attributes,
      );
    });

    describe('primary live-link conversion', () => {
      const articleUrl = '/hausa/articles/example';
      const liveUrl = 'https://www.bbc.com/hausa/live/example';

      const renderArticleLink = ({
        href = liveUrl,
        pageType = ARTICLE_PAGE,
        service = 'hausa',
        componentName = 'top-stories',
        experimentVariant = 'control',
        combined = false,
        toggles = defaultToggles,
      } = {}) => {
        mockServiceContextValue = { ...mockServiceContextValue, service };
        const Component = combined ? TestCombinedLink : TestComponentSingleLink;
        return render(
          <OptimizelyProvider optimizely={defaultOptimizely} isServerSide>
            <Component
              href={href}
              hookProps={{ componentName, experimentVariant }}
            />
          </OptimizelyProvider>,
          {
            pageMetadata: {
              atiAnalytics: pidginData.metadata.atiAnalytics,
              type: pageType,
            },
            pageData: pidginData,
            pageType,
            pathname: articleUrl,
            service,
            toggles,
          },
        );
      };

      beforeEach(() => {
        localStorage.clear();
        hasEnrolled.mockReturnValue(true);
        getEngagementEvents({
          userId: defaultOptimizely.user.id,
          pageType: ARTICLE_PAGE,
          url: articleUrl,
          now: Date.now(),
        });
      });

      afterEach(() => localStorage.clear());

      it.each([
        ['control', 'top-stories'],
        ['variant', 'top-stories'],
        ['variant', 'top-bar-live-promo'],
        ['control', 'related-content'],
        ['control', 'brand'],
      ])(
        'tracks live links for %s visitors from %s',
        async (experimentVariant, componentName) => {
          const { getByRole } = renderArticleLink({
            experimentVariant,
            componentName,
          });
          await act(async () => fireEvent.click(getByRole('link')));

          expect(defaultOptimizely.track).toHaveBeenCalledWith(
            'live-link-click',
            defaultOptimizely.user.id,
            defaultOptimizely.user.attributes,
          );
          expect(
            defaultOptimizely.track.mock.calls.filter(
              ([name]) => name === 'live-link-click',
            ),
          ).toHaveLength(1);
        },
      );

      it.each([
        { href: '/hausa/live/example?foo=bar#updates' },
        { href: 'https://www.bbc.co.uk/hausa/live/example' },
        { href: 'https://www.test.bbc.com/hausa/live/example' },
      ])('recognises live links at $href', async ({ href }) => {
        const { getByRole } = renderArticleLink({ href });
        await act(async () => fireEvent.click(getByRole('link')));
        expect(defaultOptimizely.track).toHaveBeenCalledWith(
          'live-link-click',
          defaultOptimizely.user.id,
          defaultOptimizely.user.attributes,
        );
      });

      it.each([
        { href: 'https://www.bbc.com/hausa/articles/example' },
        { href: 'https://www.bbc.com/hausa/live/' },
        { href: 'https://www.bbc.com/somali/live/example' },
        { href: 'https://example.com/hausa/live/example' },
        { pageType: LIVE_PAGE },
        { service: 'hindi' },
        { toggles: { eventTracking: { enabled: false } } },
      ])('does not convert an out-of-scope click: %j', async options => {
        const { getByRole } = renderArticleLink(options);
        await act(async () => fireEvent.click(getByRole('link')));
        expect(defaultOptimizely.track).not.toHaveBeenCalledWith(
          'live-link-click',
          expect.anything(),
          expect.anything(),
        );
      });

      it.each(['unenrolled', 'expired', 'subsequent visit', 'other visitor'])(
        'does not convert for an %s visitor',
        async state => {
          localStorage.clear();
          hasEnrolled.mockReturnValue(state !== 'unenrolled');
          getEngagementEvents({
            userId:
              state === 'other visitor' ? 'other' : defaultOptimizely.user.id,
            pageType: ARTICLE_PAGE,
            url: articleUrl,
            now: Date.now() - 31 * 60 * 1000,
          });
          if (state === 'subsequent visit') {
            getEngagementEvents({
              userId: defaultOptimizely.user.id,
              pageType: ARTICLE_PAGE,
              url: articleUrl,
              now: Date.now(),
            });
          }
          const { getByRole } = renderArticleLink();
          await act(async () => fireEvent.click(getByRole('link')));
          expect(defaultOptimizely.track).not.toHaveBeenCalledWith(
            'live-link-click',
            expect.anything(),
            expect.anything(),
          );
        },
      );

      it.each([false, true])(
        'preserves native modified clicks while tracking the conversion (combined: %s)',
        async combined => {
          const { getByText } = renderArticleLink({ combined });
          const target = getByText(combined ? 'Live link' : 'Link');
          const clickEvent = createEvent.click(target, { shiftKey: true });

          await act(async () => fireEvent(target, clickEvent));

          expect(clickEvent.defaultPrevented).toBe(false);
          expect(defaultOptimizely.track).toHaveBeenCalledWith(
            'live-link-click',
            defaultOptimizely.user.id,
            defaultOptimizely.user.attributes,
          );
          expect(defaultOptimizely.close).not.toHaveBeenCalled();
          expect(windowLocationAssignSpy).not.toHaveBeenCalled();
        },
      );

      it.each([
        { ctrlKey: true },
        { metaKey: true },
        { shiftKey: true },
        { altKey: true },
        { button: 1 },
      ])(
        'preserves native nested promo clicks with tracking disabled: %j',
        async clickOptions => {
          const { getByText } = renderArticleLink({
            combined: true,
            toggles: { eventTracking: { enabled: false } },
          });
          const target = getByText('Live link');
          const clickEvent = createEvent.click(target, clickOptions);

          await act(async () => fireEvent(target, clickEvent));

          expect(clickEvent.defaultPrevented).toBe(false);
          expect(defaultOptimizely.track).not.toHaveBeenCalled();
          expect(defaultOptimizely.close).not.toHaveBeenCalled();
          expect(windowLocationAssignSpy).not.toHaveBeenCalled();
        },
      );

      it.each([false, true])(
        'flushes the primary conversion before navigation (combined: %s)',
        async combined => {
          let finishFlush;
          defaultOptimizely.close.mockImplementationOnce(
            () =>
              new Promise(resolve => {
                finishFlush = resolve;
              }),
          );
          const { getByRole } = renderArticleLink({
            combined,
            componentName: 'brand',
          });
          fireEvent.click(getByRole('link'));

          await waitFor(() =>
            expect(defaultOptimizely.close).toHaveBeenCalledTimes(1),
          );
          expect(windowLocationAssignSpy).not.toHaveBeenCalled();
          expect(defaultOptimizely.track).toHaveBeenCalledWith(
            'live-link-click',
            defaultOptimizely.user.id,
            defaultOptimizely.user.attributes,
          );
          await act(async () => finishFlush());
          expect(windowLocationAssignSpy).toHaveBeenCalledWith(liveUrl);
        },
      );
    });

    it('should track dismissal events without cancelling them', async () => {
      const { result } = renderHook(
        () =>
          useClickTrackerHandler({
            ...eventTrackingData,
            isDismissal: true,
          }),
        { wrapper: trackingWrapper },
      );
      const event = {
        currentTarget: document,
        key: 'Escape',
        preventDefault: jest.fn(),
        stopPropagation: jest.fn(),
      };

      await act(() => result.current.onClick(event));

      expect(reverbMock.userActionEvent).toHaveBeenCalledTimes(1);
      expect(event.preventDefault).not.toHaveBeenCalled();
      expect(event.stopPropagation).not.toHaveBeenCalled();
    });

    it('should send a single tracking request on click', async () => {
      const {
        metadata: { atiAnalytics, type },
      } = pidginData;

      const { getByTestId } = render(
        <TestComponent hookProps={eventTrackingData} />,
        {
          pageMetadata: { atiAnalytics, type },
          pageData: pidginData,
          pageType: STORY_PAGE,
          pathname: '/pidgin',
          service: 'pidgin',
          toggles: defaultToggles,
        },
      );

      expect(reverbMock.userActionEvent).not.toHaveBeenCalled();

      await act(() => userEvent.click(getByTestId('test-component')));

      expect(reverbMock.userActionEvent).toHaveBeenCalledTimes(1);

      await act(() => userEvent.click(getByTestId('test-component')));

      expect(reverbMock.userActionEvent).toHaveBeenCalledTimes(1);

      expect(reverbMock.userActionEvent).toHaveBeenCalledWith(
        'viewability',
        '',
        {
          event: {
            category: 'viewability',
            action: 'select',
          },
          group: {
            name: 'article-sty',
            type: 'brand',
          },
          item: {
            name: 'brand',
          },
        },
        undefined,
        undefined,
        true,
      );
    });

    it('should not send a tracking request if the toggle is disabled', async () => {
      const {
        metadata: { atiAnalytics, type },
      } = pidginData;

      const { getByTestId } = render(
        <TestComponent hookProps={eventTrackingData} />,
        {
          pageMetadata: { atiAnalytics, type },
          pageData: pidginData,
          pageType: STORY_PAGE,
          pathname: '/pidgin',
          service: 'pidgin',
          toggles: { eventTracking: { enabled: false } },
        },
      );

      await act(() => userEvent.click(getByTestId('test-component')));

      expect(reverbMock.userActionEvent).toHaveBeenCalledTimes(0);
    });

    it('should send tracking request on click of child element (button)', async () => {
      const {
        metadata: { atiAnalytics, type },
      } = pidginData;

      const { getByText } = render(
        <TestComponent hookProps={eventTrackingData} />,
        {
          pageMetadata: { atiAnalytics, type },
          pageData: pidginData,
          pageType: STORY_PAGE,
          pathname: '/pidgin',
          service: 'pidgin',
          toggles: defaultToggles,
        },
      );

      await act(() => userEvent.click(getByText('Button')));

      expect(reverbMock.userActionEvent).toHaveBeenCalledTimes(1);

      expect(reverbMock.userActionEvent).toHaveBeenCalledWith(
        'viewability',
        '',
        {
          event: {
            category: 'viewability',
            action: 'select',
          },
          group: {
            name: 'article-sty',
            type: 'brand',
          },
          item: {
            name: 'brand',
          },
        },
        undefined,
        undefined,
        true,
      );
    });

    it('should send tracking request with the URL of the next page on click of a link', async () => {
      const {
        metadata: { atiAnalytics, type },
      } = pidginData;

      const TestLink = () => {
        const { onClick: handleClick } =
          useClickTrackerHandler(eventTrackingData);

        return (
          <div>
            {/* eslint-disable-next-line jsx-a11y/anchor-is-valid */}
            <a
              href="https://www.bbc.com/pidgin/articles/c93gd1yxng1o"
              onClick={handleClick}
            >
              Link
            </a>
          </div>
        );
      };

      const { getByText } = render(<TestLink />, {
        pageMetadata: { atiAnalytics, type },
        pageData: pidginData,
        pageType: STORY_PAGE,
        pathname: '/pidgin',
        service: 'pidgin',
        toggles: defaultToggles,
      });

      await act(() => userEvent.click(getByText('Link')));

      expect(reverbMock.userActionEvent).toHaveBeenCalledWith(
        'viewability',
        '',
        {
          event: {
            category: 'viewability',
            action: 'select',
          },
          group: {
            name: 'article-sty',
            type: 'brand',
          },
          item: {
            link: 'https://www.bbc.com/pidgin/articles/c93gd1yxng1o',
            name: 'brand',
          },
        },
        undefined,
        undefined,
        true,
      );
    });

    it('should only track clicks on the child component if clicks are tracked on both a parent and child', async () => {
      const parentHookProps = {
        componentName: 'header',
      };

      const {
        metadata: { atiAnalytics, type },
      } = pidginData;

      const TestComponentContainer = () => {
        const handleClick = useClickTrackerHandler(parentHookProps);

        return (
          <div {...handleClick}>
            <TestComponent hookProps={eventTrackingData} />
          </div>
        );
      };

      const { getByText } = render(<TestComponentContainer />, {
        pageMetadata: { atiAnalytics, type },
        pageData: pidginData,
        pageType: STORY_PAGE,
        pathname: '/pidgin',
        service: 'pidgin',
        toggles: defaultToggles,
      });

      await act(() => userEvent.click(getByText('Button')));

      expect(reverbMock.userActionEvent).toHaveBeenCalledTimes(1);

      expect(reverbMock.userActionEvent).toHaveBeenCalledWith(
        'viewability',
        '',
        {
          event: {
            category: 'viewability',
            action: 'select',
          },
          group: {
            name: 'article-sty',
            type: 'brand',
          },
          item: {
            name: 'brand',
          },
        },
        undefined,
        undefined,
        true,
      );
    });

    it('should allow the user to navigate after clicking on a tracked link even if the tracking request fails', async () => {
      const err = new Error('An error');

      const errorReverbMock = {
        ...reverbMock,
        userActionEvent: jest.fn(() => Promise.reject(err)),
      };

      // eslint-disable-next-line no-underscore-dangle
      window.__reverb = {
        __reverbLoadedPromise: Promise.resolve(errorReverbMock),
      };

      const url = 'https://bbc.com/pidgin';

      const {
        metadata: { atiAnalytics, type },
      } = pidginData;

      const { getByText } = render(
        <TestComponentSingleLink
          hookProps={{ ...eventTrackingData, href: url }}
        />,
        {
          pageMetadata: { atiAnalytics, type },
          pageData: pidginData,
          pageType: STORY_PAGE,
          pathname: '/pidgin',
          service: 'pidgin',
          toggles: defaultToggles,
        },
      );

      await act(() => userEvent.click(getByText('Link')));

      expect(errorReverbMock.userActionEvent).toHaveBeenCalledTimes(1);
      expect(errorReverbMock.userActionEvent).rejects.toThrow(err);

      expect(windowLocationAssignSpy).toHaveBeenCalledTimes(1);
      expect(windowLocationAssignSpy).toHaveBeenCalledWith(url);
    });

    it('should not send tracking request on right click', () => {
      const {
        metadata: { atiAnalytics, type },
      } = pidginData;

      const { getByText } = render(
        <TestComponent hookProps={eventTrackingData} />,
        {
          pageMetadata: { atiAnalytics, type },
          pageData: pidginData,
          pageType: STORY_PAGE,
          pathname: '/pidgin',
          service: 'pidgin',
          toggles: defaultToggles,
        },
      );

      act(() => {
        fireEvent.contextMenu(getByText('Button'));
      });

      expect(reverbMock.userActionEvent).not.toHaveBeenCalledTimes(1);
    });

    it('should not navigate to the next page if preventNavigation is true', async () => {
      const url = 'https://bbc.com/pidgin';
      const {
        metadata: { atiAnalytics, type },
      } = pidginData;

      const { getByText } = render(
        <TestComponent
          hookProps={{
            ...eventTrackingData,
            href: url,
            preventNavigation: true,
          }}
        />,
        {
          pageMetadata: { atiAnalytics, type },
          pageData: pidginData,
          pageType: STORY_PAGE,
          pathname: '/pidgin',
          service: 'pidgin',
          toggles: defaultToggles,
        },
      );

      await act(() => userEvent.click(getByText('Link')));

      await waitFor(() => {
        expect(windowLocationAssignSpy).not.toHaveBeenCalled();
      });
    });

    it('should be able to override the campaignID that is sent to ATI', async () => {
      const campaignID = 'custom-campaign';
      const {
        metadata: { atiAnalytics, type },
      } = pidginData;

      const { getByTestId } = render(
        <TestComponent hookProps={{ ...eventTrackingData, campaignID }} />,
        {
          pageMetadata: { atiAnalytics, type },
          pageData: pidginData,
          pageType: STORY_PAGE,
          pathname: '/pidgin',
          service: 'pidgin',
          toggles: defaultToggles,
        },
      );

      await act(() => userEvent.click(getByTestId('test-component')));

      expect(reverbMock.userActionEvent).toHaveBeenCalledWith(
        'viewability',
        '',
        {
          event: { action: 'select', category: 'viewability' },
          group: {
            name: 'custom-campaign',
            type: 'brand',
          },
          item: { name: 'brand' },
        },
        undefined,
        undefined,
        true,
      );
    });

    it('should use componentName property if provided in eventTrackingData object', async () => {
      const {
        metadata: { atiAnalytics, type },
      } = pidginData;

      const { getByTestId } = render(
        <OptimizelyProvider optimizely={defaultOptimizely} isServerSide>
          <TestComponent
            hookProps={{
              ...eventTrackingData,
              experimentName: 'mockExperiment',
              experimentVariant: 'variation_a',
              sendOptimizelyEvents: true,
            }}
          />
        </OptimizelyProvider>,
        {
          pageMetadata: { atiAnalytics, type },
          pageData: pidginData,
          pageType: STORY_PAGE,
          pathname: '/pidgin',
          service: 'pidgin',
          toggles: defaultToggles,
        },
      );

      fireEvent.click(getByTestId('test-component'));

      expect(defaultOptimizely.track).toHaveBeenCalledTimes(1);
      expect(defaultOptimizely.track).toHaveBeenCalledWith(
        'brand-clicks',
        defaultOptimizely.user.id,
        { foo: 'bar' },
      );
    });

    it('should use the Optimizely component name without changing the Piano component name', async () => {
      const {
        metadata: { atiAnalytics, type },
      } = pidginData;

      const { getByTestId } = render(
        <OptimizelyProvider optimizely={defaultOptimizely} isServerSide>
          <TestComponent
            hookProps={{
              ...eventTrackingData,
              optimizelyComponentName: 'sticky-navigation',
              experimentName: 'mockExperiment',
              experimentVariant: 'variation_a',
              sendOptimizelyEvents: true,
            }}
          />
        </OptimizelyProvider>,
        {
          pageMetadata: { atiAnalytics, type },
          pageData: pidginData,
          pageType: STORY_PAGE,
          pathname: '/pidgin',
          service: 'pidgin',
          toggles: defaultToggles,
        },
      );

      fireEvent.click(getByTestId('test-component'));

      expect(defaultOptimizely.track).toHaveBeenCalledWith(
        'sticky-navigation-clicks',
        defaultOptimizely.user.id,
        { foo: 'bar' },
      );
      expect(defaultOptimizely.track).not.toHaveBeenCalledWith(
        'brand-clicks',
        expect.anything(),
        expect.anything(),
      );
    });

    it('uses the Optimizely component name with the shared click suffix', () => {
      const {
        metadata: { atiAnalytics, type },
      } = pidginData;
      const { getByTestId } = render(
        <OptimizelyProvider optimizely={defaultOptimizely} isServerSide>
          <TestComponent
            hookProps={{
              ...eventTrackingData,
              optimizelyComponentName: 'live-promo',
              experimentVariant: 'variant',
              sendOptimizelyEvents: true,
            }}
          />
        </OptimizelyProvider>,
        {
          pageMetadata: { atiAnalytics, type },
          pageData: pidginData,
          pageType: STORY_PAGE,
          pathname: '/pidgin',
          service: 'pidgin',
          toggles: defaultToggles,
        },
      );

      fireEvent.click(getByTestId('test-component'));

      expect(defaultOptimizely.track).toHaveBeenCalledWith(
        'live-promo-clicks',
        defaultOptimizely.user.id,
        defaultOptimizely.user.attributes,
      );
    });

    it.each([
      ...[
        'hausa',
        'persian',
        'russian',
        'swahili',
        'burmese',
        'gahuza',
        'somali',
      ].map(service => ({ service, enrolled: true, expected: true })),
      { service: 'hausa', enrolled: false, expected: false },
      { service: 'hindi', enrolled: true, expected: false },
      { service: 'mundo', enrolled: true, expected: false },
    ])(
      'tracks existing onward journey clicks for enrolled visitors: $service, $enrolled',
      ({ service, enrolled, expected }) => {
        mockServiceContextValue = {
          ...mockServiceContextValue,
          service,
        };
        hasEnrolled.mockReturnValue(enrolled);
        const {
          metadata: { atiAnalytics, type },
        } = pidginData;
        const { getByTestId } = render(
          <OptimizelyProvider optimizely={defaultOptimizely} isServerSide>
            <TestComponent hookProps={{ componentName: 'top-stories' }} />
          </OptimizelyProvider>,
          {
            pageMetadata: { atiAnalytics, type },
            pageData: pidginData,
            pageType: STORY_PAGE,
            pathname: '/pidgin',
            service,
            toggles: defaultToggles,
          },
        );

        fireEvent.click(getByTestId('test-component'));

        if (expected) {
          expect(defaultOptimizely.track).toHaveBeenCalledWith(
            'oj_clicks',
            defaultOptimizely.user.id,
            defaultOptimizely.user.attributes,
          );
        } else {
          expect(defaultOptimizely.track).not.toHaveBeenCalledWith(
            'oj_clicks',
            expect.anything(),
            expect.anything(),
          );
        }
      },
    );

    it('should not send an Optimizely event for an off variation without control group tracking enabled', async () => {
      const {
        metadata: { atiAnalytics, type },
      } = pidginData;

      const { getByTestId } = render(
        <OptimizelyProvider optimizely={defaultOptimizely} isServerSide>
          <TestComponent
            hookProps={{
              ...eventTrackingData,
              experimentName: 'mockExperiment',
              experimentVariant: 'off',
              sendOptimizelyEvents: true,
            }}
          />
        </OptimizelyProvider>,
        {
          pageMetadata: { atiAnalytics, type },
          pageData: pidginData,
          pageType: STORY_PAGE,
          pathname: '/pidgin',
          service: 'pidgin',
          toggles: defaultToggles,
        },
      );

      fireEvent.click(getByTestId('test-component'));

      expect(defaultOptimizely.track).not.toHaveBeenCalled();
    });

    it('should fire event to Optimizely if optimizely object exists', async () => {
      const {
        metadata: { atiAnalytics, type },
      } = pidginData;

      const { getByTestId } = render(
        <OptimizelyProvider optimizely={defaultOptimizely} isServerSide>
          <TestComponent
            hookProps={{
              ...eventTrackingData,
              experimentName: 'mockExperiment',
              experimentVariant: 'variation_a',
              sendOptimizelyEvents: true,
            }}
          />
        </OptimizelyProvider>,
        {
          pageMetadata: { atiAnalytics, type },
          pageData: pidginData,
          pageType: STORY_PAGE,
          pathname: '/pidgin',
          service: 'pidgin',
          toggles: defaultToggles,
        },
      );

      fireEvent.click(getByTestId('test-component'));

      expect(defaultOptimizely.track).toHaveBeenCalledTimes(1);
      expect(defaultOptimizely.track).toHaveBeenCalledWith(
        'brand-clicks',
        defaultOptimizely.user.id,
        { foo: 'bar' },
      );
    });

    it('should not fire event to Optimizely if optimizely object is undefined', async () => {
      const mockOptimizelyTrack = jest.fn();
      const mockOptimizely = undefined;

      const {
        metadata: { atiAnalytics, type },
      } = pidginData;

      const { getByTestId } = render(
        <TestComponent
          hookProps={{ ...eventTrackingData, ...mockOptimizely }}
        />,
        {
          pageMetadata: { atiAnalytics, type },
          pageData: pidginData,
          pageType: STORY_PAGE,
          pathname: '/pidgin',
          service: 'pidgin',
          toggles: defaultToggles,
        },
      );

      fireEvent.click(getByTestId('test-component'));

      expect(mockOptimizelyTrack).toHaveBeenCalledTimes(0);
    });
  });

  describe('Resonance dual-run', () => {
    const {
      metadata: { atiAnalytics, type },
    } = pidginData;

    const nextPageUrl = 'https://www.bbc.com/pidgin/articles/c93gd1yxng1o';

    const TestLink = ({ trackingData }) => {
      const { onClick: handleClick } = useClickTrackerHandler(trackingData);

      return (
        <a href={nextPageUrl} onClick={handleClick}>
          Link
        </a>
      );
    };

    const renderTestLink = ({
      trackingData = eventTrackingData,
      pageMetadata = { atiAnalytics, type },
      toggles = defaultToggles,
    } = {}) =>
      render(<TestLink trackingData={trackingData} />, {
        pageMetadata,
        pageData: pidginData,
        pageType: STORY_PAGE,
        pathname: '/pidgin',
        service: 'pidgin',
        toggles,
      });

    beforeEach(() => {
      mockServiceContextValue = {
        atiAnalyticsProducerId: '70',
        atiAnalyticsProducerName: 'PIDGIN',
        service: 'pidgin',
        resonanceEnabled: true,
      };

      // eslint-disable-next-line no-underscore-dangle
      window.__reverb = {
        __reverbLoadedPromise: Promise.resolve(reverbMock),
      };
    });

    it('should dispatch a select event with the destination URL when resonanceEnabled is true', async () => {
      const { getByText } = renderTestLink();

      await act(() => userEvent.click(getByText('Link')));

      expect(reverbMock.userActionEvent).toHaveBeenCalledTimes(1);
      expect(dispatchViewabilityEvent).toHaveBeenCalledTimes(1);
      expect(dispatchViewabilityEvent).toHaveBeenCalledWith(
        expect.objectContaining({
          event: expect.objectContaining({
            action: 'select',
            grouping: atiAnalytics.pageIdentifier,
            subcategory: 'brand',
          }),
          item: expect.objectContaining({ link: nextPageUrl }),
        }),
      );
    });

    it('should prefer the url from the tracking data over the destination URL', async () => {
      const { getByText } = renderTestLink({
        trackingData: {
          ...eventTrackingData,
          url: 'https://www.bbc.com/pidgin/custom-url',
        },
      });

      await act(() => userEvent.click(getByText('Link')));

      expect(dispatchViewabilityEvent).toHaveBeenCalledWith(
        expect.objectContaining({
          item: expect.objectContaining({
            link: 'https://www.bbc.com/pidgin/custom-url',
          }),
        }),
      );
    });

    it('should include item and group tracker data', async () => {
      const { getByText } = renderTestLink({
        trackingData: {
          ...eventTrackingData,
          groupTracker: { name: 'group name', itemCount: 20 },
          itemTracker: { type: 'portrait-video-promo', position: 1 },
        },
      });

      await act(() => userEvent.click(getByText('Link')));

      expect(dispatchViewabilityEvent).toHaveBeenCalledWith(
        expect.objectContaining({
          group: expect.objectContaining({
            name: 'group name',
            itemCount: 20,
          }),
          item: expect.objectContaining({
            type: 'portrait-video-promo',
            position: 1,
          }),
        }),
      );
    });

    it('should navigate to the destination URL after dispatching', async () => {
      const { getByText } = renderTestLink();

      await act(() => userEvent.click(getByText('Link')));

      expect(dispatchViewabilityEvent).toHaveBeenCalledTimes(1);
      expect(windowLocationAssignSpy).toHaveBeenCalledWith(nextPageUrl);
      expect(dispatchViewabilityEvent.mock.invocationCallOrder[0]).toBeLessThan(
        windowLocationAssignSpy.mock.invocationCallOrder[0],
      );
    });

    it('should still dispatch and navigate when the Reverb event fails', async () => {
      reverbMock.userActionEvent.mockRejectedValueOnce(
        new Error('Reverb failed'),
      );

      const { getByText } = renderTestLink();

      await act(() => userEvent.click(getByText('Link')));

      expect(dispatchViewabilityEvent).toHaveBeenCalledTimes(1);
      expect(windowLocationAssignSpy).toHaveBeenCalledWith(nextPageUrl);
    });

    it('should only dispatch once for repeat clicks on the same link', async () => {
      const { getByText } = renderTestLink();

      await act(() => userEvent.click(getByText('Link')));
      await act(() => userEvent.click(getByText('Link')));

      expect(dispatchViewabilityEvent).toHaveBeenCalledTimes(1);
    });

    it('should not dispatch when resonanceEnabled is false', async () => {
      mockServiceContextValue = {
        ...mockServiceContextValue,
        resonanceEnabled: false,
      };

      const { getByText } = renderTestLink();

      await act(() => userEvent.click(getByText('Link')));

      expect(reverbMock.userActionEvent).toHaveBeenCalledTimes(1);
      expect(dispatchViewabilityEvent).not.toHaveBeenCalled();
      expect(windowLocationAssignSpy).toHaveBeenCalledWith(nextPageUrl);
    });

    it('should not dispatch when tracking is disabled', async () => {
      const { getByText } = renderTestLink({
        toggles: { eventTracking: { enabled: false } },
      });

      await act(() => userEvent.click(getByText('Link')));

      expect(dispatchViewabilityEvent).not.toHaveBeenCalled();
    });

    it('should not dispatch when required ATI tracking props are missing', async () => {
      const { getByText } = renderTestLink({
        pageMetadata: null,
      });

      await act(() => userEvent.click(getByText('Link')));

      expect(dispatchViewabilityEvent).not.toHaveBeenCalled();
    });
  });

  describe('Error handling', () => {
    it('should not throw error and not send event to ATI when no tracking data passed into hook', async () => {
      const {
        metadata: { atiAnalytics, type },
      } = pidginData;

      const { container, getByText } = render(
        <TestComponent hookProps={undefined} />,
        {
          pageMetadata: { atiAnalytics, type },
          pageData: pidginData,
          pageType: STORY_PAGE,
          pathname: '/pidgin',
          service: 'pidgin',
          toggles: defaultToggles,
        },
      );

      await act(() => userEvent.click(getByText('Button')));

      expect(container.error).toBeUndefined();
      expect(reverbMock.userActionEvent).not.toHaveBeenCalled();
    });

    it('should not throw error and not send event to ATI when no pageData is provided from context providers', async () => {
      const { container, getByText } = render(
        <TestComponent hookProps={eventTrackingData} />,
        {
          pageMetadata: undefined,
          pageData: undefined,
          pageType: STORY_PAGE,
          pathname: '/pidgin',
          service: 'pidgin',
          toggles: defaultToggles,
        },
      );

      await act(() => userEvent.click(getByText('Button')));

      expect(container.error).toBeUndefined();
      expect(reverbMock.userActionEvent).not.toHaveBeenCalled();
    });

    it('should not throw error and not send event to ATI when unexpected data passed into hook', async () => {
      const trackingData = {
        foo: 'bar',
      };

      const {
        metadata: { atiAnalytics, type },
      } = pidginData;

      const { container, getByText } = render(
        <TestComponent hookProps={trackingData} />,
        {
          pageMetadata: { atiAnalytics, type },
          pageData: pidginData,
          pageType: STORY_PAGE,
          pathname: '/pidgin',
          service: 'pidgin',
          toggles: defaultToggles,
        },
      );

      await act(() => userEvent.click(getByText('Button')));

      expect(container.error).toBeUndefined();
      expect(reverbMock.userActionEvent).not.toHaveBeenCalled();
    });

    it('should not throw error and not send event to ATI when unexpected data type passed into hook', async () => {
      const trackingData = ['unexpected data type'];

      const {
        metadata: { atiAnalytics, type },
      } = pidginData;

      const { container, getByText } = render(
        <TestComponent hookProps={trackingData} />,
        {
          pageMetadata: { atiAnalytics, type },
          pageData: pidginData,
          pageType: STORY_PAGE,
          pathname: '/pidgin',
          service: 'pidgin',
          toggles: defaultToggles,
        },
      );

      await act(() => userEvent.click(getByText('Button')));

      expect(container.error).toBeUndefined();
      expect(reverbMock.userActionEvent).not.toHaveBeenCalled();
    });
  });

  describe('Lite Site - Click tracking', () => {
    it('Returns a valid ati tracking url given the input props', () => {
      const { result } = renderHook(
        () =>
          constructReverbUrl({
            eventTrackingData: {
              ...eventTrackingData,
              campaignID: 'custom-campaign',
            },
            eventType: 'click',
          }),
        {
          wrapper,
        },
      );

      const { searchParams } = urlToObject(result.current);

      expect(searchParams).toEqual({
        idclient: '{idclient}',
        s: '596068',
        r: '{screenResolutionColourDepth}',
        re: '{browserViewportResolution}',
        hl: '{timestamp}',
        ts: '{epochTimestamp}',
        lng: '{language}',
        app_type: 'lite',
        app_name: 'undefined',
        language: 'undefined',
        content_type: 'STY',
        events:
          '[{"name":"viewability.select","data":{"item":{"name":"brand","link":"{forwardingLink}"},"event":{"category":"viewability","action":"select"},"group":{"name":"custom-campaign","type":"brand"},"user":{"id":null},"app":{"type":"lite"}}}]',
        context: '[{"data":{"page":{},"site":{"level2_id":null}}}]',
      });
    });
  });
});
