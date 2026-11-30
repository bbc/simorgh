/* eslint-disable camelcase -- keys are Optimizely experiment IDs */
/**
 * Every experiment rendered with `<Experiment>`, mapped to its variation keys
 * in Optimizely. `<Experiment name>` only accepts names listed here, and its
 * `variation` is typed from the matching keys.
 *
 * Keep entries in alphabetical order. When an experiment is torn down, delete
 * its entry: TypeScript then flags every `<Experiment>` still using it.
 */
export type Experiments = {
  newswb_ws_hindi_editorial_picks_follow_promo: 'control' | 'variant';
  newswb_ws_hindi_map_save_later_promo: 'control' | 'registration_banner';
  newswb_ws_homepage_account_promo_banner_copy_rerun: 'control' | 'variant_3';
  newswb_ws_message_banner_cta_glow: 'control' | 'variant';
  newswb_ws_pwa_promo_prompt: 'control' | 'on';
  newswb_ws_sticky_navigation: 'control' | 'sticky_navigation_variant';
};

export type ExperimentName = keyof Experiments;

export type VariationOf<Name extends ExperimentName> = Experiments[Name];
