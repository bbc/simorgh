import type { AppEnv } from '../../utilities/env';

export type PhotoGalleryTestSuite = {
  path: string;
  service: string;
  runForEnv: AppEnv[];
  format: 'canonical' | 'amp' | 'lite';
};

export type PhotoGalleryAtiTestSuite = {
  path: string;
  service: string;
  pageIdentifier: string;
  siteId: number;
};

const canonicalSmokeTestSuites: Omit<PhotoGalleryTestSuite, 'format'>[] = [
  { path: '/pidgin/50913502', service: 'pidgin', runForEnv: ['live'] },
  {
    path: '/pidgin/sport-23252855',
    service: 'pidgin',
    runForEnv: ['test', 'local'],
  },
  { path: '/thai/thailand-49950038', service: 'thai', runForEnv: ['local'] },
  {
    path: '/zhongwen/trad/chinese-news-49065935',
    service: 'zhongwen',
    runForEnv: ['local'],
  },
];

const canonicalNonSmokeTestSuites: Omit<PhotoGalleryTestSuite, 'format'>[] = [
  {
    path: '/afaanoromoo/oduu-41217768',
    service: 'afaanoromoo',
    runForEnv: ['live'],
  },
  {
    path: '/arabic/art-and-culture-38260491',
    service: 'arabic',
    runForEnv: ['local'],
  },
  {
    path: '/indonesia/indonesia-41635759',
    service: 'indonesia',
    runForEnv: ['local'],
  },
  {
    path: '/mundo/deportes-36935058',
    service: 'mundo',
    runForEnv: ['local', 'live'],
  },
  { path: '/mundo/noticias-23147451', service: 'mundo', runForEnv: ['test'] },
  {
    path: '/persian/magazine-49281981',
    service: 'persian',
    runForEnv: ['live'],
  },
  { path: '/persian/23104784', service: 'persian', runForEnv: ['test'] },
  {
    path: '/serbian/lat/srbija-46748932',
    service: 'serbian',
    runForEnv: ['local'],
  },
];

export const isSmokeRun = !['false', '0'].includes(
  process.env.SMOKE ?? 'false',
);
const canonicalTestSuites = (
  isSmokeRun ? canonicalSmokeTestSuites : canonicalNonSmokeTestSuites
).filter(
  ({ service }) =>
    !process.env.ONLY_SERVICE || process.env.ONLY_SERVICE === service,
);

export const photoGallerySuites: PhotoGalleryTestSuite[] =
  canonicalTestSuites.flatMap(suite => [
    { ...suite, format: 'canonical' },
    { ...suite, path: `${suite.path}.amp`, format: 'amp' },
    ...(['news', 'sport', 'newsround'].includes(suite.service)
      ? []
      : [{ ...suite, path: `${suite.path}.lite`, format: 'lite' as const }]),
  ]);

export const photoGalleryAtiTestSuites: PhotoGalleryAtiTestSuite[] = [
  {
    path: '/afaanoromoo/oduu-41217768',
    service: 'afaanoromoo',
    pageIdentifier: 'afaanoromoo.news.photo_gallery.41217768.page',
    siteId: 2,
  },
  {
    path: '/persian/magazine-49281981',
    service: 'persian',
    pageIdentifier: 'persian.magazine.photo_gallery.49281981.page',
    siteId: 69,
  },
  {
    path: '/pidgin/50913502',
    service: 'pidgin',
    pageIdentifier: 'pidgin.photo_gallery.50913502.page',
    siteId: 70,
  },
  {
    path: '/thai/thailand-49950038',
    service: 'thai',
    pageIdentifier: 'thai.thailand.photo_gallery.49950038.page',
    siteId: 90,
  },
  {
    path: '/zhongwen/trad/chinese-news-49065935',
    service: 'zhongwen',
    pageIdentifier: 'zhongwentrad.chinese_news.photo_gallery.49065935.page',
    siteId: 38,
  },
  {
    path: '/korean/features-41397333',
    service: 'korean',
    pageIdentifier: 'korean.features.photo_gallery.41397333.page',
    siteId: 57,
  },
];
