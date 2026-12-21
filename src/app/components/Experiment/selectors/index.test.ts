import {
  ARTICLE_PAGE,
  AUDIO_PAGE,
  CORRESPONDENT_STORY_PAGE,
  DOWNLOADS_PAGE,
  HOME_PAGE,
  LIVE_PAGE,
  LIVE_RADIO_PAGE,
  LIVE_TV_PAGE,
  MEDIA_ARTICLE_PAGE,
  MEDIA_ASSET_PAGE,
  MOST_READ_PAGE,
  MY_NEWS_PAGE,
  PHOTO_GALLERY_PAGE,
  STATIC_PAGE,
  STORY_PAGE,
  TOPIC_PAGE,
  TV_PAGE,
  UGC_PAGE,
  UNKNOWN_PAGE,
} from '#app/routes/utils/pageTypes';
import type { PageTypes, Services } from '#app/models/types/global';
import { EXPERIMENTS } from '../experiments';
import { getPageMetricsExperiments, isServerSideExperimentEnabled } from '.';

type Forwarded = { name: string; services: Services[]; pageTypes: PageTypes[] };

const byName = (list: Forwarded[]) =>
  [...list].sort((a, b) => a.name.localeCompare(b.name));

// enabledExperimentsList before the registry replaced it.
const FORWARDED_EXPERIMENTS: Forwarded[] = [
  {
    name: 'newswb_ws_topbarojs_read_more',
    services: ['polska'],
    pageTypes: [ARTICLE_PAGE],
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
    services: [
      'hausa',
      'persian',
      'russian',
      'swahili',
      'burmese',
      'gahuza',
      'somali',
    ],
    pageTypes: [ARTICLE_PAGE, LIVE_PAGE],
  },
  {
    name: 'newswb_ws_hindi_editorial_picks_follow_promo',
    services: ['hindi'],
    pageTypes: ['topic'],
  },
  {
    name: 'newswb_ws_brasil_my_bbc_label',
    services: ['portuguese'],
    pageTypes: [
      HOME_PAGE,
      ARTICLE_PAGE,
      MEDIA_ARTICLE_PAGE,
      TOPIC_PAGE,
      MY_NEWS_PAGE,
      LIVE_PAGE,
      MOST_READ_PAGE,
      AUDIO_PAGE,
      TV_PAGE,
      LIVE_RADIO_PAGE,
      LIVE_TV_PAGE,
      STATIC_PAGE,
      DOWNLOADS_PAGE,
      UGC_PAGE,
      UNKNOWN_PAGE,
      MEDIA_ASSET_PAGE,
      STORY_PAGE,
      PHOTO_GALLERY_PAGE,
      CORRESPONDENT_STORY_PAGE,
    ],
  },
];

describe('experiment selectors', () => {
  describe('isServerSideExperimentEnabled', () => {
    it('registers the same forwarded experiments as before', () => {
      const forwarded = Object.entries(EXPERIMENTS).flatMap(
        ([name, config]): Forwarded[] =>
          config.type === 'server' && config.services.length
            ? [
                {
                  name,
                  services: [...config.services],
                  pageTypes: [...config.pageTypes],
                },
              ]
            : [],
      );

      expect(byName(forwarded)).toEqual(byName(FORWARDED_EXPERIMENTS));
    });

    it.each(
      FORWARDED_EXPERIMENTS.flatMap(({ name, services, pageTypes }) =>
        services.flatMap(service =>
          pageTypes.map(pageType => ({ name, service, pageType })),
        ),
      ),
    )('is true for $name on $service $pageType pages', experiment => {
      expect(isServerSideExperimentEnabled(experiment)).toBe(true);
    });

    it.each([
      [
        'another service',
        'newswb_ws_contextual_live_promo',
        'hindi',
        'article',
      ],
      ['another page type', 'newswb_ws_contextual_live_promo', 'hausa', 'home'],
      [
        'another Top Bar service',
        'newswb_ws_topbarojs_read_more',
        'hindi',
        'article',
      ],
      [
        'another Top Bar page type',
        'newswb_ws_topbarojs_read_more',
        'polska',
        'home',
      ],
      [
        'a client-side experiment',
        'newswb_ws_message_banner_cta_glow',
        'hindi',
        'home',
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
      [ARTICLE_PAGE, ['newswb_ws_contextual_live_promo']],
      [MEDIA_ARTICLE_PAGE, []],
      [
        HOME_PAGE,
        [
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
