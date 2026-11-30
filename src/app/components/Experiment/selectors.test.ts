import {
  ARTICLE_PAGE,
  HOME_PAGE,
  LIVE_PAGE,
  MEDIA_ARTICLE_PAGE,
  TOPIC_PAGE,
} from '#app/routes/utils/pageTypes';
import {
  getPageMetricsExperiments,
  getServerSideExperimentConfigs,
  isServerSideExperimentEnabled,
} from './selectors';

const byName = <T extends { name: string }>(list: T[]) =>
  [...list].sort((a, b) => a.name.localeCompare(b.name));

describe('experiment selectors', () => {
  describe('getServerSideExperimentConfigs', () => {
    it('matches the experiments forwarded before the registry', () => {
      expect(byName(getServerSideExperimentConfigs())).toEqual(
        byName([
          {
            name: 'test_server_side_experiment_visits_aa',
            services: [
              'afaanoromoo',
              'afrique',
              'amharic',
              'igbo',
              'somali',
              'swahili',
              'tigrinya',
              'yoruba',
            ],
            pageTypes: ['home'],
          },
          {
            name: 'newswb_ws_homepage_account_promo_banner_copy_rerun',
            services: ['hindi'],
            pageTypes: ['home'],
          },
          {
            name: 'newswb_ws_hindi_map_save_later_promo',
            services: ['hindi'],
            pageTypes: [ARTICLE_PAGE, MEDIA_ARTICLE_PAGE],
          },
          {
            name: 'newswb_ws_contextual_live_promo',
            services: ['mundo'],
            pageTypes: ['article'],
          },
          {
            name: 'newswb_ws_hindi_editorial_picks_follow_promo',
            services: ['hindi'],
            pageTypes: ['topic'],
          },
          // Registered as server-side, but not forwarded anywhere yet.
          {
            name: 'newswb_ws_pwa_promo_prompt',
            services: [],
            pageTypes: [],
          },
        ]),
      );
    });
  });

  describe('isServerSideExperimentEnabled', () => {
    it('is true for a forwarded service and page type', () => {
      expect(
        isServerSideExperimentEnabled({
          name: 'newswb_ws_hindi_map_save_later_promo',
          service: 'hindi',
          pageType: MEDIA_ARTICLE_PAGE,
        }),
      ).toBe(true);
    });

    it.each([
      [
        'another service',
        'newswb_ws_contextual_live_promo',
        'hindi',
        'article',
      ],
      ['another page type', 'newswb_ws_contextual_live_promo', 'mundo', 'home'],
      [
        'a client-side experiment',
        'newswb_ws_sticky_navigation',
        'news',
        'article',
      ],
      ['an unregistered experiment', 'not_an_experiment', 'mundo', 'article'],
      ['an inherited property name', 'constructor', 'mundo', 'article'],
    ] as const)('is false for %s', (_, name, service, pageType) => {
      expect(isServerSideExperimentEnabled({ name, service, pageType })).toBe(
        false,
      );
    });
  });

  describe('getPageMetricsExperiments', () => {
    it.each([
      [ARTICLE_PAGE, ['newswb_ws_sticky_navigation']],
      [MEDIA_ARTICLE_PAGE, []],
      [
        HOME_PAGE,
        [
          'test_server_side_experiment_visits_aa',
          'newswb_ws_homepage_account_promo_banner_copy_rerun',
          'newswb_ws_message_banner_cta_glow',
        ],
      ],
      [TOPIC_PAGE, ['newswb_ws_hindi_editorial_picks_follow_promo']],
    ] as const)(
      'matches the experiments collecting page metrics on %s pages before the registry',
      (pageType, experiments) => {
        expect([...getPageMetricsExperiments(pageType)].sort()).toEqual(
          [...experiments].sort(),
        );
      },
    );

    it('is empty for page types without page metrics', () => {
      expect(getPageMetricsExperiments(LIVE_PAGE)).toEqual([]);
    });
  });
});
