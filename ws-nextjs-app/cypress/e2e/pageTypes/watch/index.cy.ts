/* eslint-disable import/no-relative-packages */
import { ARTICLE_PAGE } from '#app/routes/utils/pageTypes';
import { assertPageView } from '../../specialFeatures/atiAnalytics/assertions';
import runTestsForPage, {
  TestDataType,
} from '../../../support/helpers/runTestsForPage';
import e2eTests from './tests';
import testsForAllPages from '../../testsForAllPages';
import testsForAllCanonicalPages from '../../testsForAllCanonicalPages';
import testsForAllAMPPages from '../../testsForAllAMPPages';
import ampE2ETests from './testsForAMPOnly';
import getPathWithSuffix from '../../../support/helpers/getPathWithSuffix';

const canonicalTests = [e2eTests, testsForAllPages, testsForAllCanonicalPages];

const appTests = [e2eTests, testsForAllPages];

const ampTests = [ampE2ETests, testsForAllPages, testsForAllAMPPages];

if (Cypress.env('APP_ENV') === 'local') {
  Cypress.config('baseUrl', 'http://localhost.bbc.com:7081');
}

const testSuites = [
  {
    path: '/arabic/watch/c7vxryk46w0qo',
    runforEnv: ['local'],
    service: 'arabic',
    tests: [...canonicalTests],
  },
  {
    path: '/arabic/watch/c3x2wy0879d9o',
    runforEnv: ['live'],
    service: 'arabic',
    tests: [...canonicalTests],
  },
  {
    path: '/tamil/watch/c36l16ny6klo',
    runforEnv: ['local', 'live'],
    service: 'tamil',
    tests: [...canonicalTests],
  },
  {
    path: '/gujarati/watch/cx2zevlw204o',
    runforEnv: ['local', 'live'],
    service: 'gujarati',
    tests: [...canonicalTests],
  },
  {
    path: '/zhongwen/watch/cr93zl51k0z9o/trad',
    runforEnv: ['local', 'live'],
    service: 'zhongwen',
    tests: [...canonicalTests],
  },
  {
    path: '/zhongwen/watch/cr93zl51k0z9o/simp',
    runforEnv: ['local', 'live'],
    service: 'zhongwen',
    tests: [...canonicalTests],
  },
];

const ampSuites = [
  {
    path: '/arabic/watch/c7vxryk46w0qo',
    runforEnv: ['local'],
    service: 'arabic',
    tests: [...ampTests],
  },
];

const appSuites = [
  {
    path: '/arabic/watch/c7vxryk46w0qo',
    runforEnv: ['local'],
    service: 'arabic',
    tests: [...appTests],
  },
  {
    path: '/arabic/watch/c3x2wy0879d9o',
    runforEnv: ['live'],
    service: 'arabic',
    tests: [...appTests],
  },
  {
    path: '/tamil/watch/c36l16ny6klo',
    runforEnv: ['local', 'live'],
    service: 'tamil',
    tests: [...appTests],
  },
  {
    path: '/zhongwen/watch/cr93zl51k0z9o/trad',
    runforEnv: ['local', 'live'],
    service: 'zhongwen',
    tests: [...appTests],
  },
  {
    path: '/zhongwen/watch/cr93zl51k0z9o/simp',
    runforEnv: ['local', 'live'],
    service: 'zhongwen',
    tests: [...appTests],
  },
];

const atiAnalyticsTestSuites = [
  {
    path: '/arabic/watch/c7vxryk46w0qo',
    runforEnv: ['local'],
    service: 'arabic',
    pageIdentifier: 'arabic.watch.c7vxryk46w0qo.page',
    siteId: 5,
    applicationType: 'responsive',
    contentType: 'article-sfv',
    tests: [assertPageView],
  },
  {
    path: '/arabic/watch/c7vxryk46w0qo',
    runforEnv: ['local'],
    service: 'arabic',
    pageIdentifier: 'arabic.watch.c7vxryk46w0qo.page',
    siteId: 5,
    applicationType: 'responsive',
    contentType: 'article-sfv',
    tests: [assertPageView],
  },
  {
    path: '/arabic/watch/c3x2wy0879d9o',
    runforEnv: ['local', 'live'],
    service: 'arabic',
    pageIdentifier: 'arabic.articles.c3x2wy0879d9o.page',
    siteId: 5,
    applicationType: 'responsive',
    contentType: 'article-sfv',
    tests: [assertPageView],
  },
  {
    path: '/tamil/watch/c36l16ny6klo',
    runforEnv: ['local', 'live'],
    service: 'tamil',
    pageIdentifier: 'tamil.watch.c36l16ny6klo.page',
    siteId: 87,
    applicationType: 'responsive',
    contentType: 'article-sfv',
    tests: [assertPageView],
  },
  {
    path: '/gujarati/watch/cx2zevlw204o',
    runforEnv: ['local', 'live'],
    service: 'gujarati',
    // This pageIdentifier assertion covers assets published before the /watch route was launched
    pageIdentifier: 'gujarati.articles.cx2zevlw204o.page',
    siteId: 50,
    applicationType: 'responsive',
    contentType: 'article-sfv',
    tests: [assertPageView],
  },
  {
    path: '/zhongwen/watch/cr93zl51k0z9o/trad',
    // Re-enable on live once this .amp route is available in Belfrage
    runforEnv: ['local'],
    service: 'zhongwen',
    pageIdentifier: 'zhongwen.articles.cr93zl51k0z9o.trad.page',
    siteId: 38,
    applicationType: 'responsive',
    contentType: 'article-sfv',
    tests: [assertPageView],
  },
  {
    path: '/zhongwen/watch/cr93zl51k0z9o/simp',
    // Re-enable on live once this .amp route is available in Belfrage
    runforEnv: ['local'],
    service: 'zhongwen',
    pageIdentifier: 'zhongwen.articles.cr93zl51k0z9o.simp.page',
    siteId: 38,
    applicationType: 'responsive',
    contentType: 'article-sfv',
    tests: [assertPageView],
  },
] as unknown as TestDataType[];

const appATIAnalyticsTestSuites = [
  {
    path: '/arabic/watch/c7vxryk46w0qo',
    runforEnv: ['local'],
    service: 'arabic',
    pageIdentifier: 'arabic.watch.c7vxryk46w0qo.page',
    siteId: 5,
    applicationType: 'responsive',
    contentType: 'article-sfv',
    tests: [assertPageView],
  },
  {
    path: '/arabic/watch/c7vxryk46w0qo',
    runforEnv: ['local'],
    service: 'arabic',
    pageIdentifier: 'arabic.watch.c7vxryk46w0qo.page',
    siteId: 5,
    applicationType: 'responsive',
    contentType: 'article-sfv',
    tests: [assertPageView],
  },
  {
    path: '/arabic/watch/c3x2wy0879d9o',
    runforEnv: ['local', 'live'],
    service: 'arabic',
    pageIdentifier: 'arabic.articles.c3x2wy0879d9o.page',
    siteId: 5,
    applicationType: 'responsive',
    contentType: 'article-sfv',
    tests: [assertPageView],
  },
  {
    path: '/tamil/watch/c36l16ny6klo',
    runforEnv: ['local', 'live'],
    service: 'tamil',
    pageIdentifier: 'tamil.watch.c36l16ny6klo.page',
    siteId: 87,
    applicationType: 'responsive',
    contentType: 'article-sfv',
    tests: [assertPageView],
  },
  {
    path: '/zhongwen/watch/cr93zl51k0z9o/trad',
    // Re-enable on live once this .amp route is available in Belfrage
    runforEnv: ['local'],
    service: 'zhongwen',
    pageIdentifier: 'zhongwen.articles.cr93zl51k0z9o.trad.page',
    siteId: 38,
    applicationType: 'responsive',
    contentType: 'article-sfv',
    tests: [assertPageView],
  },
  {
    path: '/zhongwen/watch/cr93zl51k0z9o/simp',
    // Re-enable on live once this .amp route is available in Belfrage
    runforEnv: ['local'],
    service: 'zhongwen',
    pageIdentifier: 'zhongwen.articles.cr93zl51k0z9o.simp.page',
    siteId: 38,
    applicationType: 'responsive',
    contentType: 'article-sfv',
    tests: [assertPageView],
  },
] as unknown as TestDataType[];

const canonicalTestSuites = testSuites;

const ampTestSuites = ampSuites.map(testSuite => {
  return {
    ...testSuite,
    path: `${testSuite.path}.amp`,
  };
});

const appTestSuites = appSuites.map(testSuite => {
  return {
    ...testSuite,
    path: `${testSuite.path}.app`,
  };
});

const atiAmpTestSuites = atiAnalyticsTestSuites.map(testSuite => {
  return {
    ...testSuite,
    path: getPathWithSuffix({ path: testSuite.path, suffix: '.amp' }),
    applicationType: 'amp',
  };
});

const atiAppTestSuites = appATIAnalyticsTestSuites.map(testSuite => {
  return {
    ...testSuite,
    path: getPathWithSuffix({ path: testSuite.path, suffix: '.app' }),
    applicationType: 'mobile-app',
  };
});

runTestsForPage({
  pageType: ARTICLE_PAGE,
  beforeEachFns: [],
  testSuites: [
    ...atiAnalyticsTestSuites,
    ...atiAmpTestSuites,
    ...atiAppTestSuites,
  ] as unknown as TestDataType[],
});

runTestsForPage({
  pageType: ARTICLE_PAGE,
  beforeEachFns: [],
  testSuites: [
    ...canonicalTestSuites,
    ...ampTestSuites,
    ...appTestSuites,
  ] as unknown as TestDataType[],
  deleteServiceWorker: true,
});
