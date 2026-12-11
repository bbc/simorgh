/* eslint-disable import/no-relative-packages */
import { ARTICLE_PAGE } from '#app/routes/utils/pageTypes';
import getPathWithSuffix from '../../../support/helpers/getPathWithSuffix';
import runTestsForPage, {
  TestDataType,
} from '../../../support/helpers/runTestsForPage';
import { assertPageView } from '../../specialFeatures/atiAnalytics/assertions';
import testsForAllAMPPages from '../../testsForAllAMPPages';
import testsForAllCanonicalPages from '../../testsForAllCanonicalPages';
import testsForAllPages from '../../testsForAllPages';
import e2eTests from './tests';
import ampE2ETests from './testsForAMPOnly';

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
    path: '/arabic/watch/cr78p48yy7qeo',
    // Re-enable on live once this .app route is available in Belfrage.
    runforEnv: [],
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
    tests: [...canonicalTests],
  },
];

const appSuites = [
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
    path: '/arabic/watch/cr78p48yy7qeo',
    // Re-enable on live once this .app route is available in Belfrage.
    runforEnv: [],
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
    // Re-enable on live once this .amp route is available in Belfrage
    runforEnv: [],
    service: 'arabic',
    pageIdentifier: 'arabic.articles.c3x2wy0879d9o.page',
    siteId: 5,
    applicationType: 'responsive',
    contentType: 'article-sfv',
    tests: [assertPageView],
  },
  {
    path: '/arabic/watch/cr78p48yy7qeo',
    // Re-enable on live once this .app route is available in Belfrage.
    runforEnv: [],
    service: 'arabic',
    pageIdentifier: 'arabic.articles.cr78p48yy7qeo.page',
    siteId: 5,
    applicationType: 'responsive',
    contentType: 'article-sfv',
    tests: [assertPageView],
  },
  {
    path: '/tamil/watch/c36l16ny6klo',
    // Re-enable on live once this .amp route is available in Belfrage
    runforEnv: ['local'],
    service: 'tamil',
    pageIdentifier: 'tamil.watch.c36l16ny6klo.page',
    siteId: 87,
    applicationType: 'responsive',
    contentType: 'article-sfv',
    tests: [assertPageView],
  },
  {
    path: '/gujarati/watch/cx2zevlw204o',
    // Re-enable on live once this .amp route is available in Belfrage
    runforEnv: ['local'],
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

const canonicalTestSuites = testSuites;

const ampTestSuites = ampSuites.map(testSuite => {
  return {
    ...testSuite,
    path: `${testSuite.path}.amp`,
    tests: [...ampTests],
  };
});

const appTestSuites = appSuites.map(testSuite => {
  return {
    ...testSuite,
    path: `${testSuite.path}.app`,
    tests: [...appTests],
  };
});

const atiAmpTestSuites = atiAnalyticsTestSuites.map(testSuite => {
  return {
    ...testSuite,
    path: getPathWithSuffix({ path: testSuite.path, suffix: '.amp' }),
    applicationType: 'amp',
  };
});

const atiAppTestSuites = atiAnalyticsTestSuites.map(testSuite => {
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
