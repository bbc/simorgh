import { Services } from '#app/models/types/global';
import type { ExperimentName } from '#app/components/Experiment/experiments';

export const LIVE_PAGE_PROMO_EXPERIMENT_NAME =
  'newswb_ws_contextual_live_promo' satisfies ExperimentName;
export const LIVE_PAGE_PROMO_EXPERIMENT_VARIANT = 'variant';
export const LIVE_PAGE_LANDING_EVENT_NAME = 'live-page-landing';
export const LIVE_PAGE_PROMO_EXPERIMENT_SERVICES: Services[] = [
  'hausa',
  'persian',
  'russian',
  'swahili',
  'burmese',
  'gahuza',
  'somali',
];
