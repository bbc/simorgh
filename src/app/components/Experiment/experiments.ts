/* eslint-disable camelcase -- keys are Optimizely experiment IDs */
// Shared by the Next.js server and the client bundle: no React or Node imports.
import type { PageTypes, Services } from '#app/models/types/global';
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

export type ExperimentConfig = {
  /** Optimizely variation keys. */
  variations: readonly string[];
  /** Page types where `OptimizelyPageMetrics` tracks activated users. */
  pageTypesForMetrics?: readonly PageTypes[];
} & (
  | { type: 'client' }
  | {
      type: 'server';
      /** Where to forward the `mvt-*` header; elsewhere it's ignored. */
      services: readonly Services[];
      pageTypes: readonly PageTypes[];
    }
);

/**
 * Every Optimizely experiment the app decides. Keep alphabetical, and delete
 * an entry when its experiment ends.
 */
export const EXPERIMENTS = {
  newswb_ws_brasil_my_bbc_label: {
    variations: ['control', 'my_bbc_label'],
    type: 'server',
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
  newswb_ws_contextual_live_promo: {
    variations: ['control', 'on'],
    type: 'server',
    services: ['mundo'],
    pageTypes: [ARTICLE_PAGE],
  },
  newswb_ws_hindi_editorial_picks_follow_promo: {
    variations: ['control', 'variant'],
    type: 'server',
    services: ['hindi'],
    pageTypes: [TOPIC_PAGE],
    pageTypesForMetrics: [TOPIC_PAGE],
  },
  newswb_ws_hindi_map_save_later_promo: {
    variations: ['control', 'registration_banner'],
    type: 'server',
    services: ['hindi'],
    // Before page data identifies a media article, its URL defaults to
    // ARTICLE_PAGE; an upstream page-type header can specify MEDIA_ARTICLE_PAGE.
    pageTypes: [ARTICLE_PAGE, MEDIA_ARTICLE_PAGE],
  },
  newswb_ws_homepage_account_promo_banner_copy_rerun: {
    variations: ['control', 'variant_3'],
    type: 'server',
    services: ['hindi'],
    pageTypes: [HOME_PAGE],
    pageTypesForMetrics: [HOME_PAGE],
  },
  newswb_ws_message_banner_cta_glow: {
    variations: ['control', 'variant'],
    type: 'client',
    pageTypesForMetrics: [HOME_PAGE],
  },
  newswb_ws_pwa_promo_prompt: {
    variations: ['control', 'on'],
    type: 'server',
    // Not forwarded for any service or page type yet.
    services: [],
    pageTypes: [],
  },
  newswb_ws_sticky_navigation: {
    variations: ['control', 'sticky_navigation_variant'],
    type: 'client',
    pageTypesForMetrics: [ARTICLE_PAGE],
  },
  // A/A tests: variation keys not confirmed against Optimizely.
  test_homepage_client_side_aa: {
    variations: ['off', 'on'],
    type: 'client',
  },
  test_page_views_aa_3: {
    variations: ['off', 'on'],
    type: 'client',
  },
  test_server_side_experiment_visits_aa: {
    variations: ['control'],
    type: 'server',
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
    pageTypes: [HOME_PAGE],
    pageTypesForMetrics: [HOME_PAGE],
  },
} as const satisfies Record<string, ExperimentConfig>;

type Registry = typeof EXPERIMENTS;

export type ExperimentName = keyof Registry;

export type VariationOf<Name extends ExperimentName> =
  Registry[Name]['variations'][number];

export type ExperimentTypeOf<Name extends ExperimentName> =
  Registry[Name]['type'];
