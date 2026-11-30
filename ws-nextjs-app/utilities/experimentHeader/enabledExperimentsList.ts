import { PageTypes, Services } from '#app/models/types/global';
import { ARTICLE_PAGE, MEDIA_ARTICLE_PAGE } from '#app/routes/utils/pageTypes';
import { LIVE_PAGE_PROMO_EXPERIMENT_NAME } from '#app/components/LivePagePromoExperiment/config';

/* 
This is a maintained list of serverside experiments that we are running.
Add enabled experiments objects inside this array in this format:
{
  name: '',
  services: [],
  pageTypes: [],
}
*/

type ServerSideExperimentConfig = {
  name: string;
  services: Services[];
  pageTypes: PageTypes[];
};

const enabledExperimentList: ServerSideExperimentConfig[] = [
  // experiment: test_server_side_experiment_visits_aa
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
    // Before page data identifies a media article, its URL defaults to
    // ARTICLE_PAGE; an upstream page-type header can specify MEDIA_ARTICLE_PAGE.
    pageTypes: [ARTICLE_PAGE, MEDIA_ARTICLE_PAGE],
  },
  {
    name: LIVE_PAGE_PROMO_EXPERIMENT_NAME,
    services: ['mundo'],
    pageTypes: ['article'],
  },
  // EXPERIMENT: Hindi Editorial Picks follow promo
  {
    name: 'newswb_ws_hindi_editorial_picks_follow_promo',
    services: ['hindi'],
    pageTypes: ['topic'],
  },
];

export default enabledExperimentList;
