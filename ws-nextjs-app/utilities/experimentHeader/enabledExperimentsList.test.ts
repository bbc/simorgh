import {
  ARTICLE_PAGE,
  HOME_PAGE,
  LIVE_PAGE,
} from '#app/routes/utils/pageTypes';
import { LIVE_PAGE_PROMO_EXPERIMENT_NAME } from '#app/components/LivePagePromoExperiment/config';
import getServerSideExperiments from './getServerSideExperiments';

describe('live page promo experiment configuration', () => {
  const headers = {
    [`mvt-${LIVE_PAGE_PROMO_EXPERIMENT_NAME}`]: 'experiment;variant',
  };

  it.each([ARTICLE_PAGE, LIVE_PAGE])(
    'enables the experiment for Mundo %s pages',
    pageType => {
      expect(
        getServerSideExperiments({ headers, service: 'mundo', pageType }),
      ).toEqual([
        {
          experimentName: LIVE_PAGE_PROMO_EXPERIMENT_NAME,
          type: 'experiment',
          variation: 'variant',
          enabled: true,
        },
      ]);
    },
  );

  it('does not enable the experiment on other services or page types', () => {
    expect(
      getServerSideExperiments({
        headers,
        service: 'news',
        pageType: LIVE_PAGE,
      })[0].enabled,
    ).toBe(false);
    expect(
      getServerSideExperiments({
        headers,
        service: 'mundo',
        pageType: HOME_PAGE,
      })[0].enabled,
    ).toBe(false);
  });
});
