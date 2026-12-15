import { HOMEPAGE_ACCOUNT_PROMO_BANNER_EXPERIMENT_NAME } from '#app/components/Account/AccountPromotionalBannerHomePageExperiment';
import { LIVE_PAGE_PROMO_EXPERIMENT_NAME } from '#app/components/LivePagePromoExperiment/config';
import { PageTypes } from '#app/models/types/global';
import {
  ARTICLE_PAGE,
  HOME_PAGE,
  MEDIA_ARTICLE_PAGE,
  TOPIC_PAGE,
} from '#app/routes/utils/pageTypes';

// Any running serverside and client side experiments which collect Optimizely Page Metrics; page view, page complete, scroll depth
// Includes PageType so that different experiments can be run on different pageTypes

type ExperimentsForPageTypeMetrics = {
  pageType: PageTypes;
  activeExperiments: string[];
}[];

const experimentsForPageMetrics: ExperimentsForPageTypeMetrics = [
  {
    pageType: ARTICLE_PAGE,
    activeExperiments: [LIVE_PAGE_PROMO_EXPERIMENT_NAME],
  },
  {
    pageType: MEDIA_ARTICLE_PAGE,
    activeExperiments: [],
  },
  {
    pageType: HOME_PAGE,
    activeExperiments: [
      HOMEPAGE_ACCOUNT_PROMO_BANNER_EXPERIMENT_NAME,
      'newswb_ws_message_banner_cta_glow',
    ],
  },
  {
    pageType: TOPIC_PAGE,
    activeExperiments: ['newswb_ws_hindi_editorial_picks_follow_promo'],
  },
];

export default experimentsForPageMetrics;
