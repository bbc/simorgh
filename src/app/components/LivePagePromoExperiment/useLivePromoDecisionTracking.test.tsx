import { createInstance, OptimizelyContext } from '@optimizely/react-sdk';
import Cookie from 'js-cookie';
import {
  render,
  waitFor,
} from '#app/components/react-testing-library-with-providers';
import { ARTICLE_PAGE, LIVE_PAGE } from '#app/routes/utils/pageTypes';
import { resetActivatedExperiments } from '#app/hooks/useOptimizelyVariation/activateExperiment';
import { hasEnrolled } from './enrollment';
import { LIVE_PAGE_PROMO_EXPERIMENT_NAME } from './config';
import useLivePromoDecisionTracking from './useLivePromoDecisionTracking';
import useShowLivePagePromoExperiment from './useShowLivePagePromoExperiment';

const optimizely = createInstance({
  datafile: {
    version: '4',
    projectId: '1',
    accountId: '1',
    revision: '1',
    groups: [],
    experiments: [],
    events: [],
    attributes: [],
    audiences: [],
    featureFlags: [],
    rollouts: [],
  },
});
const addListener = jest.spyOn(
  optimizely.notificationCenter,
  'addNotificationListener',
);
const removeListener = jest.spyOn(
  optimizely.notificationCenter,
  'removeNotificationListener',
);
const track = jest.spyOn(optimizely, 'track').mockImplementation(jest.fn());

const Tracker = () => {
  useLivePromoDecisionTracking();
  return null;
};

const renderTracker = (pageType: typeof ARTICLE_PAGE | typeof LIVE_PAGE) =>
  render(
    <OptimizelyContext.Provider
      value={{ optimizely, isServerSide: true, timeout: undefined }}
    >
      <Tracker />
    </OptimizelyContext.Provider>,
    { pageType, service: 'hausa' },
  );

const decision = {
  userId: 'visitor',
  decisionInfo: {
    flagKey: LIVE_PAGE_PROMO_EXPERIMENT_NAME,
    variationKey: 'control',
    decisionEventDispatched: true,
  },
};

describe('live promo decision tracking', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.clear();
    Cookie.set('ckns_mvt', 'visitor');
    window.history.replaceState(null, '', '/hausa/articles/example');
  });

  afterEach(() => {
    Cookie.remove('ckns_mvt');
    resetActivatedExperiments();
  });

  it('only enrolls after an active live promo impression is dispatched', () => {
    const { unmount } = renderTracker(ARTICLE_PAGE);
    const listener = addListener.mock.calls[0][1];
    listener({
      ...decision,
      decisionInfo: {
        ...decision.decisionInfo,
        decisionEventDispatched: false,
      },
    });
    expect(hasEnrolled()).toBe(false);

    listener({
      ...decision,
      decisionInfo: { ...decision.decisionInfo, flagKey: 'another-experiment' },
    });
    expect(hasEnrolled()).toBe(false);

    listener(decision);
    expect(hasEnrolled()).toBe(true);

    unmount();
    expect(removeListener).toHaveBeenCalledWith(
      addListener.mock.results[0].value,
    );
  });

  it('tracks engagement across article and live decisions without double counting', () => {
    const article = renderTracker(ARTICLE_PAGE);
    const articleListener = addListener.mock.calls[0][1];
    articleListener(decision);
    articleListener(decision);
    article.unmount();

    window.history.replaceState(null, '', '/hausa/live/example');
    renderTracker(LIVE_PAGE);
    const liveListener = addListener.mock.calls[1][1];
    liveListener(decision);
    liveListener(decision);

    expect(track).toHaveBeenCalledTimes(1);
    expect(track).toHaveBeenCalledWith('content-pages-2-plus');
  });

  it('does not count activity from unrelated experiment decisions', () => {
    renderTracker(ARTICLE_PAGE);
    const listener = addListener.mock.calls[0][1];
    listener(decision);
    const engagementState = localStorage.getItem(
      'contextual_live_promo_homepage_engagement',
    );

    listener({
      ...decision,
      decisionInfo: { ...decision.decisionInfo, flagKey: 'another-experiment' },
    });
    expect(
      localStorage.getItem('contextual_live_promo_homepage_engagement'),
    ).toBe(engagementState);
  });

  it('records a return visit only after a later dispatched decision', () => {
    const now = Date.UTC(2026, 0, 1);
    const clock = jest.spyOn(Date, 'now').mockReturnValue(now);
    const article = renderTracker(ARTICLE_PAGE);
    const listener = addListener.mock.calls[0][1];
    listener(decision);
    listener({
      ...decision,
      decisionInfo: { ...decision.decisionInfo, variationKey: 'off' },
    });
    expect(track).not.toHaveBeenCalled();
    article.unmount();

    clock.mockReturnValue(now + 31 * 60 * 1000);
    window.history.replaceState(null, '', '/hausa/articles/another');
    renderTracker(ARTICLE_PAGE);
    const nextListener = addListener.mock.calls[1][1];
    nextListener(decision);
    nextListener(decision);

    expect(track).toHaveBeenCalledTimes(1);
    expect(track).toHaveBeenCalledWith('return-visit-within-7-days');
    clock.mockRestore();
  });

  it('subscribes before article and live control decisions are dispatched', async () => {
    const originalMatchMedia = window.matchMedia;
    window.matchMedia = jest.fn().mockImplementation(query => ({
      matches: false,
      media: query,
      addListener: jest.fn(),
      removeListener: jest.fn(),
    }));
    const onReady = jest
      .spyOn(optimizely, 'onReady')
      .mockResolvedValue({ success: true });
    const originalDecide = optimizely.decide.bind(optimizely);
    const decide = jest.spyOn(optimizely, 'decide').mockImplementation(key => {
      addListener.mock.calls[addListener.mock.calls.length - 1]?.[1](decision);
      return originalDecide(key);
    });

    const Experiment = () => {
      const showPromo = useShowLivePagePromoExperiment({
        headline: 'Live coverage',
        destinationUrl: '/hausa/live/example',
      });
      return showPromo ? <span>Promo</span> : null;
    };

    try {
      const component = (
        <OptimizelyContext.Provider
          value={{ optimizely, isServerSide: true, timeout: undefined }}
        >
          <Experiment />
        </OptimizelyContext.Provider>
      );
      const options = {
        service: 'hausa' as const,
        statusCode: 200,
        serverSideExperiments: [
          {
            experimentName: LIVE_PAGE_PROMO_EXPERIMENT_NAME,
            variation: 'control',
            enabled: true,
          },
        ],
      };
      const article = render(component, {
        ...options,
        pageType: ARTICLE_PAGE,
        pathname: '/hausa/articles/example',
      });

      await waitFor(() => expect(hasEnrolled()).toBe(true));
      expect(article.queryByText('Promo')).toBeNull();
      article.unmount();

      window.history.replaceState(null, '', '/hausa/live/example');
      const live = render(component, {
        ...options,
        pageType: LIVE_PAGE,
        pathname: '/hausa/live/example',
      });

      await waitFor(() =>
        expect(track).toHaveBeenCalledWith('content-pages-2-plus'),
      );
      expect(live.queryByText('Promo')).toBeNull();
    } finally {
      decide.mockRestore();
      onReady.mockRestore();
      window.matchMedia = originalMatchMedia;
    }
  });
});
