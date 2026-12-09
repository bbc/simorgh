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
    path: '/portuguese/listen/cqx36ey0kld4o',
    runforEnv: ['local'],
    service: 'portuguese',
    tests: [...canonicalTests],
  },
  {
    path: '/dari/listen/c4z1p12mn62po',
    runforEnv: ['local'],
    service: 'dari',
    tests: [...canonicalTests],
  },
  {
    path: '/tamil/listen/cw3xlkprxv82o',
    runforEnv: ['local'],
    service: 'tamil',
    tests: [...canonicalTests],
  },
  {
    path: '/tamil/listen/cwyzlmrmy87o',
    runforEnv: ['live'],
    service: 'tamil',
    tests: [...canonicalTests],
  },
  {
    path: '/portuguese/listen/cj62yn475xrwo',
    // Re-enable on live once this .app route is available in Belfrage.
    runforEnv: [],
    service: 'portuguese',
    tests: [...canonicalTests],
  },
  {
    path: '/zhongwen/listen/cgn50l2wz6kqo/trad',
    runforEnv: ['local'],
    service: 'zhongwen',
    tests: [...canonicalTests],
  },
  {
    path: '/zhongwen/listen/cgn50l2wz6kqo/simp',
    runforEnv: ['local'],
    service: 'zhongwen',
    tests: [...canonicalTests],
  },
];

const assetsWithEmbeddedPlayer = [
  {
    path: '/portuguese/listen/cqx36ey0kld4o',
    runforEnv: ['local'],
    service: 'portuguese',
    tests: [...canonicalTests],
  },
  {
    path: '/tamil/listen/cw3xlkprxv82o',
    runforEnv: ['local'],
    service: 'tamil',
    tests: [...canonicalTests],
  },
  {
    path: '/zhongwen/listen/cgn50l2wz6kqo/trad',
    runforEnv: ['local'],
    service: 'zhongwen',
    tests: [...canonicalTests],
  },
  {
    path: '/zhongwen/listen/cgn50l2wz6kqo/simp',
    runforEnv: ['local'],
    service: 'zhongwen',
    tests: [...canonicalTests],
  },
];

const atiAnalyticsTestSuites = [
  {
    path: '/portuguese/listen/cqx36ey0kld4o',
    runforEnv: ['local'],
    service: 'portuguese',
    pageIdentifier: 'portuguese.listen.cqx36ey0kld4o.page',
    siteId: 33,
    applicationType: 'responsive',
    contentType: 'article-sfv',
    tests: [assertPageView],
  },
  {
    path: '/dari/listen/c4z1p12mn62po',
    runforEnv: ['local'],
    service: 'dari',
    pageIdentifier: 'dari.listen.c4z1p12mn62po.page',
    siteId: 142,
    applicationType: 'responsive',
    contentType: 'article-sfv',
    tests: [assertPageView],
  },
  {
    path: '/tamil/listen/cw3xlkprxv82o',
    runforEnv: ['local'],
    service: 'tamil',
    pageIdentifier: 'tamil.listen.cw3xlkprxv82o.page',
    siteId: 87,
    applicationType: 'responsive',
    contentType: 'article-sfv',
    tests: [assertPageView],
  },
  {
    path: '/tamil/listen/cwyzlmrmy87o',
    // Re-enable on live once this .app route is available in Belfrage
    runforEnv: ['local'],
    service: 'tamil',
    // This pageIdentifier assertion covers assets published before the /listen route was launched
    pageIdentifier: 'tamil.articles.cwyzlmrmy87o.page',
    siteId: 87,
    applicationType: 'responsive',
    contentType: 'article',
    tests: [assertPageView],
  },
  {
    path: '/portuguese/listen/cj62yn475xrwo',
    // Re-enable on live once this .app route is available in Belfrage
    runforEnv: [],
    service: 'portuguese',
    pageIdentifier: 'portuguese.articles.cj62yn475xrwo.page',
    siteId: 33,
    applicationType: 'responsive',
    contentType: 'article-sfv',
    tests: [assertPageView],
  },
  {
    path: '/zhongwen/listen/cgn50l2wz6kqo/trad',
    runforEnv: ['local'],
    service: 'zhongwen',
    pageIdentifier: 'zhongwen.listen.cgn50l2wz6kqo.trad.page',
    siteId: 38,
    applicationType: 'responsive',
    contentType: 'article-sfv',
    tests: [assertPageView],
  },
  {
    path: '/zhongwen/listen/cgn50l2wz6kqo/simp',
    runforEnv: ['local'],
    service: 'zhongwen',
    pageIdentifier: 'zhongwen.listen.cgn50l2wz6kqo.simp.page',
    siteId: 38,
    applicationType: 'responsive',
    contentType: 'article-sfv',
    tests: [assertPageView],
  },
] as unknown as TestDataType[];

const canonicalTestSuites = testSuites;

const ampTestSuites = assetsWithEmbeddedPlayer.map(testSuite => {
  return {
    ...testSuite,
    path: `${testSuite.path}.amp`,
    tests: [...ampTests],
  };
});

const appTestSuites = canonicalTestSuites.map(testSuite => {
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
