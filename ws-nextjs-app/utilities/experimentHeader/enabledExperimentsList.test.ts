import {
  ARTICLE_PAGE,
  HOME_PAGE,
  LIVE_PAGE,
} from '#app/routes/utils/pageTypes';
import { LIVE_PAGE_PROMO_EXPERIMENT_NAME } from '#app/components/LivePagePromoExperiment/config';
import getServerSideExperiments from './getServerSideExperiments';

describe('live page promo experiment configuration', () => {
  const services = [
    'hausa',
    'persian',
    'russian',
    'swahili',
    'burmese',
    'gahuza',
    'somali',
  ] as const;
  const headers = {
    [`mvt-${LIVE_PAGE_PROMO_EXPERIMENT_NAME}`]: 'experiment;variant',
  };

  it.each(
    services.flatMap(service =>
      [ARTICLE_PAGE, LIVE_PAGE].map(pageType => ({
        service,
        pageType,
      })),
    ),
  )(
    'enables the experiment for $service $pageType pages',
    ({ service, pageType }) => {
      expect(getServerSideExperiments({ headers, service, pageType })).toEqual([
        {
          experimentName: LIVE_PAGE_PROMO_EXPERIMENT_NAME,
          type: 'experiment',
          variation: 'variant',
          enabled: true,
        },
      ]);
    },
  );

  it.each(['hindi', 'mundo'] as const)(
    'does not enable the experiment for %s',
    service => {
      expect(
        getServerSideExperiments({
          headers,
          service,
          pageType: ARTICLE_PAGE,
        })[0].enabled,
      ).toBe(false);
    },
  );

  it.each(services)(
    'does not enable the experiment on %s homepages',
    service => {
      expect(
        getServerSideExperiments({
          headers,
          service,
          pageType: HOME_PAGE,
        })[0].enabled,
      ).toBe(false);
    },
  );
});
