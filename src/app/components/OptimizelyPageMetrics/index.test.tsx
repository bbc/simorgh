import { act, PropsWithChildren } from 'react';
import { screen, waitFor } from '@testing-library/react';
import { RequestContextProvider } from '#app/contexts/RequestContext';
import { PageTypes, Services } from '#app/models/types/global';
import {
  ARTICLE_PAGE,
  HOME_PAGE,
  TOPIC_PAGE,
} from '#app/routes/utils/pageTypes';
import {
  notifyDecision,
  resetDecisionStore,
} from '#app/lib/optimizelyDecisionStore';
import { render } from '../react-testing-library-with-providers';
import OptimizelyPageMetrics from '.';

jest.mock('./PageCompleteTracking', () => () => (
  <div data-testid="page-complete-tracking" />
));
jest.mock('./ScrollDepthTracking', () => () => (
  <div data-testid="scroll-depth-tracking" />
));

const mockPageMetrics: { pageType: PageTypes; activeExperiments: string[] }[] =
  [];

jest.mock('#app/components/Experiment/selectors', () => ({
  getPageMetricsExperiments: (pageType: PageTypes) =>
    mockPageMetrics
      .filter(entry => entry.pageType === pageType)
      .flatMap(entry => entry.activeExperiments),
}));

interface Props {
  pageType: PageTypes;
  service: Services;
  isAmp?: boolean;
}

const ContextWrap = ({
  pageType,
  children,
  service,
  isAmp,
}: PropsWithChildren<Props>) => (
  <RequestContextProvider
    isAmp={isAmp}
    pageType={pageType}
    service={service}
    pathname="/pathname"
  >
    {children}
  </RequestContextProvider>
);

describe('OptimizelyPageMetrics', () => {
  beforeEach(() => {
    mockPageMetrics.splice(0, mockPageMetrics.length);
    resetDecisionStore();
  });

  it.each([true, false])(
    'tracks Hindi topic page metrics only after activation (activated: %s)',
    activated => {
      const { getPageMetricsExperiments } = jest.requireActual<
        typeof import('#app/components/Experiment/selectors')
      >('#app/components/Experiment/selectors');
      mockPageMetrics.push({
        pageType: TOPIC_PAGE,
        activeExperiments: getPageMetricsExperiments(TOPIC_PAGE),
      });

      if (activated) {
        notifyDecision('newswb_ws_hindi_editorial_picks_follow_promo');
      }

      render(
        <ContextWrap pageType={TOPIC_PAGE} service="hindi">
          <OptimizelyPageMetrics trackPageComplete trackPageDepth />
        </ContextWrap>,
      );

      if (activated) {
        expect(
          screen.getByTestId('page-complete-tracking'),
        ).toBeInTheDocument();
        expect(screen.getByTestId('scroll-depth-tracking')).toBeInTheDocument();
      } else {
        expect(
          screen.queryByTestId('page-complete-tracking'),
        ).not.toBeInTheDocument();
        expect(
          screen.queryByTestId('scroll-depth-tracking'),
        ).not.toBeInTheDocument();
      }
    },
  );

  it('should not include tracking when isAmp is true', () => {
    mockPageMetrics.push({
      pageType: ARTICLE_PAGE,
      activeExperiments: ['mockExperiment1', 'mockExperiment2'],
    });
    notifyDecision('mockExperiment1');
    render(
      <ContextWrap pageType={ARTICLE_PAGE} service="news" isAmp>
        <OptimizelyPageMetrics trackPageDepth trackPageComplete />
      </ContextWrap>,
    );
    expect(
      screen.queryByTestId('page-complete-tracking'),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByTestId('scroll-depth-tracking'),
    ).not.toBeInTheDocument();
  });

  it('should render no tracking components by default when all tracking flags are false', () => {
    mockPageMetrics.push({
      pageType: ARTICLE_PAGE,
      activeExperiments: ['mockExperiment1', 'mockExperiment2'],
    });
    notifyDecision('mockExperiment1');
    render(
      <ContextWrap pageType={ARTICLE_PAGE} service="news">
        <OptimizelyPageMetrics />
      </ContextWrap>,
    );
    expect(
      screen.queryByTestId('page-complete-tracking'),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByTestId('scroll-depth-tracking'),
    ).not.toBeInTheDocument();
  });

  it('should render PageCompleteTracking when trackPageComplete is true', () => {
    mockPageMetrics.push({
      pageType: ARTICLE_PAGE,
      activeExperiments: ['mockExperiment1', 'mockExperiment2'],
    });
    notifyDecision('mockExperiment1');
    render(
      <ContextWrap pageType={ARTICLE_PAGE} service="news">
        <OptimizelyPageMetrics trackPageComplete />
      </ContextWrap>,
    );
    expect(screen.getByTestId('page-complete-tracking')).toBeInTheDocument();
  });

  it('should render ScrollDepthTracking when trackPageDepth is true', () => {
    mockPageMetrics.push({
      pageType: ARTICLE_PAGE,
      activeExperiments: ['mockExperiment1', 'mockExperiment2'],
    });
    notifyDecision('mockExperiment1');
    render(
      <ContextWrap pageType={ARTICLE_PAGE} service="news">
        <OptimizelyPageMetrics trackPageDepth />
      </ContextWrap>,
    );
    expect(screen.getByTestId('scroll-depth-tracking')).toBeInTheDocument();
  });

  it('should render all tracking components when all flags are true', () => {
    mockPageMetrics.push({
      pageType: ARTICLE_PAGE,
      activeExperiments: ['mockExperiment1', 'mockExperiment2'],
    });
    notifyDecision('mockExperiment1');
    render(
      <ContextWrap pageType={ARTICLE_PAGE} service="news">
        <OptimizelyPageMetrics trackPageComplete trackPageDepth />
      </ContextWrap>,
    );
    expect(screen.getByTestId('page-complete-tracking')).toBeInTheDocument();
    expect(screen.getByTestId('scroll-depth-tracking')).toBeInTheDocument();
  });

  it('should not include tracking when there are no experiments running', () => {
    render(
      <ContextWrap pageType={ARTICLE_PAGE} service="news">
        <OptimizelyPageMetrics trackPageComplete />
      </ContextWrap>,
    );
    expect(
      screen.queryByTestId('page-complete-tracking'),
    ).not.toBeInTheDocument();
  });

  it('should not include tracking when a user is not activated in any experiment', () => {
    mockPageMetrics.push({
      pageType: ARTICLE_PAGE,
      activeExperiments: ['mockExperiment1'],
    });
    render(
      <ContextWrap pageType={ARTICLE_PAGE} service="news">
        <OptimizelyPageMetrics trackPageComplete />
      </ContextWrap>,
    );
    expect(
      screen.queryByTestId('page-complete-tracking'),
    ).not.toBeInTheDocument();
  });

  it('should not include tracking when pageType does not match', () => {
    mockPageMetrics.push({
      pageType: HOME_PAGE,
      activeExperiments: ['mockExperiment1', 'mockExperiment2'],
    });
    notifyDecision('mockExperiment1');
    render(
      <ContextWrap pageType={ARTICLE_PAGE} service="news">
        <OptimizelyPageMetrics trackPageComplete trackPageDepth />
      </ContextWrap>,
    );
    expect(
      screen.queryByTestId('page-complete-tracking'),
    ).not.toBeInTheDocument();
  });

  it('should not include tracking when experiment names do not match activated experiments', () => {
    mockPageMetrics.push({
      pageType: ARTICLE_PAGE,
      activeExperiments: ['invalidExperiment'],
    });
    notifyDecision('someOtherExperiment');
    render(
      <ContextWrap pageType={ARTICLE_PAGE} service="news">
        <OptimizelyPageMetrics trackPageComplete trackPageDepth />
      </ContextWrap>,
    );
    expect(
      screen.queryByTestId('page-complete-tracking'),
    ).not.toBeInTheDocument();
  });

  describe('Multiple experiments on different page types', () => {
    it('should render correctly when a user is in an experiment on the current page type', () => {
      mockPageMetrics.push(
        {
          pageType: ARTICLE_PAGE,
          activeExperiments: ['mockExperiment1'],
        },
        {
          pageType: HOME_PAGE,
          activeExperiments: ['mockExperiment2'],
        },
      );
      notifyDecision('mockExperiment1');
      render(
        <ContextWrap pageType={ARTICLE_PAGE} service="news">
          <OptimizelyPageMetrics trackPageComplete trackPageDepth />
        </ContextWrap>,
      );
      expect(screen.getByTestId('page-complete-tracking')).toBeInTheDocument();
      expect(screen.getByTestId('scroll-depth-tracking')).toBeInTheDocument();
    });

    it('should not include tracking when a user is not in an experiment on the current page type', () => {
      mockPageMetrics.push(
        {
          pageType: ARTICLE_PAGE,
          activeExperiments: ['mockExperiment1'],
        },
        {
          pageType: HOME_PAGE,
          activeExperiments: ['mockExperiment2'],
        },
      );
      notifyDecision('mockExperiment2');
      render(
        <ContextWrap pageType={ARTICLE_PAGE} service="news">
          <OptimizelyPageMetrics trackPageComplete trackPageDepth />
        </ContextWrap>,
      );
      expect(
        screen.queryByTestId('page-complete-tracking'),
      ).not.toBeInTheDocument();
      expect(
        screen.queryByTestId('scroll-depth-tracking'),
      ).not.toBeInTheDocument();
    });
  });

  describe('Decision store updates', () => {
    it('should mount trackers when a decision is notified after initial render', async () => {
      mockPageMetrics.push({
        pageType: ARTICLE_PAGE,
        activeExperiments: ['mockExperiment1'],
      });
      render(
        <ContextWrap pageType={ARTICLE_PAGE} service="news">
          <OptimizelyPageMetrics trackPageDepth />
        </ContextWrap>,
      );
      expect(
        screen.queryByTestId('scroll-depth-tracking'),
      ).not.toBeInTheDocument();

      act(() => {
        notifyDecision('mockExperiment1');
      });

      await waitFor(() => {
        expect(screen.getByTestId('scroll-depth-tracking')).toBeInTheDocument();
      });
    });

    it('should not mount trackers when an irrelevant decision is notified', async () => {
      mockPageMetrics.push({
        pageType: ARTICLE_PAGE,
        activeExperiments: ['mockExperiment1'],
      });
      render(
        <ContextWrap pageType={ARTICLE_PAGE} service="news">
          <OptimizelyPageMetrics trackPageDepth />
        </ContextWrap>,
      );

      act(() => {
        notifyDecision('unrelatedExperiment');
      });

      await waitFor(() => {
        expect(
          screen.queryByTestId('scroll-depth-tracking'),
        ).not.toBeInTheDocument();
      });
    });
  });
});
