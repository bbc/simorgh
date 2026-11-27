import { PageTypes } from '#app/models/types/global';

export type LiteSiteTestSuite = {
  path: string;
  runforEnv: string[];
  service: string;
  pageType: PageTypes;
  headers?: Record<string, string>;
};

const runforEnv = ['local'];

const addPageTypeHeaders = (suites: LiteSiteTestSuite[]) =>
  suites.map(suite => ({
    ...suite,
    headers: {
      'page-type': suite.pageType,
      ...suite.headers,
    },
  }));

const baseTestSuites: LiteSiteTestSuite[] = [
  {
    path: '/burmese/live/ckg19998pldt.lite',
    runforEnv,
    pageType: 'live' as PageTypes,
    service: 'burmese',
  },
  {
    path: '/hindi.lite',
    runforEnv,
    pageType: 'home' as PageTypes,
    service: 'hindi',
  },
  {
    path: '/nepali/bbc_nepali_radio/liveradio.lite',
    runforEnv,
    pageType: 'liveRadio' as PageTypes,
    service: 'nepali',
  },
  {
    path: '/pidgin/popular/read.lite',
    runforEnv,
    pageType: 'mostRead' as PageTypes,
    service: 'pidgin',
  },
  {
    path: '/gahuza/bbc_gahuza_radio/programmes/p0340x2m.lite',
    runforEnv,
    pageType: 'audio' as PageTypes,
    service: 'gahuza',
  },
  {
    path: '/gahuza/bbc_gahuza_radio/w3ct7wjx.lite',
    runforEnv,
    pageType: 'audio' as PageTypes,
    service: 'gahuza',
  },
  {
    path: '/gahuza/podcasts/p07yh8hb.lite',
    runforEnv,
    pageType: 'audio' as PageTypes,
    service: 'gahuza',
  },
  {
    path: '/gahuza/podcasts/p07yh8hb/p094vs2n.lite',
    runforEnv,
    pageType: 'audio' as PageTypes,
    service: 'gahuza',
  },
  {
    path: '/hindi/topics/cm5m26q8qxpt.lite',
    runforEnv,
    pageType: 'topic' as PageTypes,
    service: 'hindi',
  },
  {
    path: '/afrique/bbc_afrique_tv/tv_programmes/w13xttmz.lite',
    runforEnv,
    pageType: 'tv' as PageTypes,
    service: 'afrique',
  },
  {
    path: '/urdu/bbc_urdu_tv/tv/w172xtwfxsl890n.lite',
    runforEnv,
    pageType: 'tv' as PageTypes,
    service: 'urdu',
  },
];

const baseArticleRelatedTestSuites: LiteSiteTestSuite[] = [
  {
    path: '/mundo/articles/cddylv9g8z0o.lite',
    runforEnv,
    pageType: 'article' as PageTypes,
    service: 'mundo',
  },
  {
    path: '/hausa/articles/c4nvy27mervo.lite',
    runforEnv,
    pageType: 'article' as PageTypes,
    service: 'hausa',
  },
  {
    path: '/arabic/media-53135426.lite',
    runforEnv,
    pageType: 'article' as PageTypes,
    service: 'arabic',
  },
  {
    path: '/arabic/art-and-culture-38260491.lite',
    runforEnv,
    pageType: 'article' as PageTypes,
    service: 'arabic',
  },
  {
    path: '/mundo/noticias-56669604.lite',
    runforEnv,
    pageType: 'article' as PageTypes,
    service: 'mundo',
  },
];

export const testSuites = addPageTypeHeaders(baseTestSuites);

export const articleRelatedTestSuites = addPageTypeHeaders(
  baseArticleRelatedTestSuites,
);
