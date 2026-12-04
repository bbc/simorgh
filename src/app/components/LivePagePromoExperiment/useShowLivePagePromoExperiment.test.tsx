import { PropsWithChildren } from 'react';
import Cookie from 'js-cookie';
import {
  renderHook,
  AllTheProviders,
} from '#app/components/react-testing-library-with-providers';
import { ARTICLE_PAGE, LIVE_PAGE } from '#app/routes/utils/pageTypes';
import useOptimizelyVariation from '#app/hooks/useOptimizelyVariation';
import { GROUP_4_MIN_WIDTH_BP } from '#app/components/ThemeProvider/mediaQueries';
import { recordEnrollment } from './enrollment';
import useShowLivePagePromoExperiment from './useShowLivePagePromoExperiment';

jest.mock('#app/hooks/useOptimizelyVariation', () => ({
  __esModule: true,
  ExperimentType: { SERVER_SIDE: 'server side experiment' },
  default: jest.fn(),
}));

const mockVariation = jest.mocked(useOptimizelyVariation);
const originalMatchMedia = window.matchMedia;
const liveBlock = {
  type: 'tipo-live',
  isLive: true,
  serviceIdentifier: 'mundo',
  destinationUrl: '/mundo/live/cemn2qq3x8vt',
};

const renderExperiment = (
  pageType: typeof ARTICLE_PAGE | typeof LIVE_PAGE,
  blocks: object[] = [liveBlock],
) => {
  const wrapper = ({ children }: PropsWithChildren) => (
    <AllTheProviders service="mundo" pageType={pageType}>
      {children}
    </AllTheProviders>
  );
  // @ts-expect-error partial Top Stories data is sufficient for the eligibility check
  return renderHook(() => useShowLivePagePromoExperiment(blocks), { wrapper });
};

describe('live promo activation eligibility', () => {
  beforeEach(() => {
    localStorage.clear();
    Cookie.set('ckns_mvt', 'visitor');
    mockVariation.mockReset();
    mockVariation.mockReturnValue('control');
    window.matchMedia = jest.fn().mockImplementation(query => ({
      matches: false,
      media: query,
      addListener: jest.fn(),
      removeListener: jest.fn(),
    }));
  });

  afterEach(() => {
    Cookie.remove('ckns_mvt');
    window.matchMedia = originalMatchMedia;
  });

  it.each(['control', 'variant'])(
    'activates %s on an eligible mobile article',
    variation => {
      mockVariation.mockReturnValue(variation);
      const { result } = renderExperiment(ARTICLE_PAGE);

      expect(mockVariation).toHaveBeenLastCalledWith(
        expect.objectContaining({ shouldActivate: true }),
      );
      expect(result.current).toBe(variation === 'variant');
    },
  );

  it.each([
    ['not live', [{ ...liveBlock, isLive: false }]],
    ['different service', [{ ...liveBlock, serviceIdentifier: 'hindi' }]],
    ['not a live page', [{ ...liveBlock, type: 'optimo' }]],
    ['no top stories', []],
  ])('does not activate for %s', (_, blocks) => {
    renderExperiment(ARTICLE_PAGE, blocks);

    expect(mockVariation).toHaveBeenLastCalledWith(
      expect.objectContaining({ shouldActivate: false }),
    );
  });

  it('does not activate an article at the desktop breakpoint', () => {
    window.matchMedia = jest.fn().mockImplementation(query => ({
      matches: query === `(min-width: ${GROUP_4_MIN_WIDTH_BP}rem)`,
      media: query,
      addListener: jest.fn(),
      removeListener: jest.fn(),
    }));
    renderExperiment(ARTICLE_PAGE);

    expect(mockVariation).toHaveBeenLastCalledWith(
      expect.objectContaining({ shouldActivate: false }),
    );
  });

  it('only activates a live page after the same visitor was enrolled', () => {
    const { unmount } = renderExperiment(LIVE_PAGE);
    expect(mockVariation).toHaveBeenLastCalledWith(
      expect.objectContaining({ shouldActivate: false }),
    );
    unmount();

    recordEnrollment();
    const { result } = renderExperiment(LIVE_PAGE);
    expect(mockVariation).toHaveBeenLastCalledWith(
      expect.objectContaining({ shouldActivate: true }),
    );
    expect(result.current).toBe(false);
  });

  it('does not treat a different visitor as enrolled', () => {
    recordEnrollment();
    Cookie.set('ckns_mvt', 'another-visitor');
    renderExperiment(LIVE_PAGE);

    expect(mockVariation).toHaveBeenLastCalledWith(
      expect.objectContaining({ shouldActivate: false }),
    );
  });
});
