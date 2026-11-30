/* eslint-disable camelcase -- keys are Optimizely experiment IDs */
// Imported by the Next.js server and the client bundle, so keep this file
// free of React and Node imports.
import type { PageTypes, Services } from '#app/models/types/global';
import {
  ARTICLE_PAGE,
  HOME_PAGE,
  MEDIA_ARTICLE_PAGE,
  TOPIC_PAGE,
} from '#app/routes/utils/pageTypes';

type ExperimentConfig = {
  /** Variation keys in Optimizely. Types `<Experiment>`'s `variation`. */
  variations: readonly string[];
  /**
   * Page types where `OptimizelyPageMetrics` tracks page views, page
   * completes and scroll depth for users activated in the experiment.
   */
  pageMetrics?: readonly PageTypes[];
} & (
  | {
      /** Bucketed in the browser by the Optimizely SDK. */
      type: 'client';
    }
  | {
      /** Bucketed at the edge, which sends the variation in an `mvt-*` header. */
      type: 'server';
      /**
       * Services and page types to forward the experiment's `mvt-*` header
       * for. Elsewhere the header is ignored, so users are never bucketed.
       */
      services: readonly Services[];
      pageTypes: readonly PageTypes[];
    }
);

/**
 * Every Optimizely experiment the app decides. `<Experiment name>` only
 * accepts names listed here, and its `variation` is typed from the matching
 * `variations`.
 *
 * Keep entries in alphabetical order. When an experiment is torn down, delete
 * its entry: TypeScript then flags every `<Experiment>` still using it.
 */
export const EXPERIMENTS = {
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
    pageMetrics: [TOPIC_PAGE],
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
    pageMetrics: [HOME_PAGE],
  },
  newswb_ws_message_banner_cta_glow: {
    variations: ['control', 'variant'],
    type: 'client',
    pageMetrics: [HOME_PAGE],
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
    pageMetrics: [ARTICLE_PAGE],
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
    pageMetrics: [HOME_PAGE],
  },
} as const satisfies Record<string, ExperimentConfig>;

type Registry = typeof EXPERIMENTS;

export type ExperimentName = keyof Registry;

export type VariationOf<Name extends ExperimentName> =
  Registry[Name]['variations'][number];

export type ExperimentTypeOf<Name extends ExperimentName> =
  Registry[Name]['type'];
