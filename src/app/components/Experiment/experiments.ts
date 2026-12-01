/* eslint-disable camelcase -- keys are Optimizely experiment IDs */
/**
 * Experiment names and their Optimizely variation keys. Keep alphabetical, and
 * delete an entry when its experiment ends.
 */
export type Experiments = {
  newswb_ws_contextual_live_promo: 'control' | 'on';
  newswb_ws_hindi_editorial_picks_follow_promo: 'control' | 'variant';
  newswb_ws_hindi_map_save_later_promo: 'control' | 'registration_banner';
  newswb_ws_homepage_account_promo_banner_copy_rerun: 'control' | 'variant_3';
  newswb_ws_message_banner_cta_glow: 'control' | 'variant';
  newswb_ws_pwa_promo_prompt: 'control' | 'on';
  newswb_ws_sticky_navigation: 'control' | 'sticky_navigation_variant';
  // A/A tests: variation keys not confirmed against Optimizely.
  test_homepage_client_side_aa: 'off' | 'on';
  test_page_views_aa_3: 'off' | 'on';
  test_server_side_experiment_visits_aa: 'control';
};

export type ExperimentName = keyof Experiments;

export type VariationOf<Name extends ExperimentName> = Experiments[Name];
