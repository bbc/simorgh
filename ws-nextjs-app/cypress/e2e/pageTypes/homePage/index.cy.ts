import runTestsForPage, {
  TestDataType,
} from '#nextjs/cypress/support/helpers/runTestsForPage';
import { HOME_PAGE } from '#app/routes/utils/pageTypes';
import canonicalTests from './testsForCanonicalOnly';
import testsForAllCanonicalPages from '../../testsForAllCanonicalPages';
import getPathWithSuffix from '../../../support/helpers/getPathWithSuffix';
import {
  assertPageView,
  assertResonancePageView,
} from '../../specialFeatures/atiAnalytics/assertions';
import {
  assertBillboardComponentView,
  assertBillboardComponentClick,
} from '../../specialFeatures/atiAnalytics/assertions/billboard';
import assertLiteSiteToMainSiteClick from '../../specialFeatures/atiAnalytics/assertions/liteSiteSummary';
import {
  assertMessageBannerComponentClick,
  assertMessageBannerComponentView,
} from '../../specialFeatures/atiAnalytics/assertions/messageBanner';
import {
  assertMostReadComponentClick,
  assertMostReadComponentView,
} from '../../specialFeatures/atiAnalytics/assertions/mostRead';
import {
  assertDropdownNavigationComponentClick,
  assertDropdownNavigationComponentView,
  assertDropdownNavigationResonanceComponentClick,
  assertDropdownNavigationResonanceComponentView,
  assertScrollableNavigationComponentClick,
  assertScrollableNavigationComponentView,
  assertScrollableNavigationResonanceComponentClick,
  assertScrollableNavigationResonanceComponentView,
} from '../../specialFeatures/atiAnalytics/assertions/navigation';
import { assertPortraitVideoCarouselComponentView } from '../../specialFeatures/atiAnalytics/assertions/portraitVideoCarousel';
import { assertPortraitVideoModalComponentView } from '../../specialFeatures/atiAnalytics/assertions/portraitVideoModal';
import {
  assertRadioScheduleComponentClick,
  assertRadioScheduleComponentView,
} from '../../specialFeatures/atiAnalytics/assertions/radioSchedule';
import urlValidationTest from '../../../support/helpers/urlValidationTest';

const tests = [urlValidationTest, canonicalTests, testsForAllCanonicalPages];

const testSuites = [
  {
    path: '/arabic',
    runforEnv: ['local', 'test', 'live'],
    service: 'arabic',
    tests,
  },
  {
    path: '/dari',
    runforEnv: ['local', 'test'],
    service: 'dari',
    tests,
  },
  {
    path: '/kyrgyz',
    // 'test' temporarily removed: https://www.test.bbc.com/kyrgyz currently returns 500 due to ongoing work
    runforEnv: ['local', 'live'],
    service: 'kyrgyz',
    tests,
  },
  {
    path: '/magyarul',
    runforEnv: ['local', 'test', 'live'],
    service: 'magyarul',
    tests,
  },
  {
    path: '/polska',
    runforEnv: ['local', 'test', 'live'],
    service: 'polska',
    tests,
  },
  {
    path: '/portuguese',
    runforEnv: ['local', 'test', 'live'],
    service: 'portuguese',
    tests,
  },
  {
    path: '/romania',
    runforEnv: ['local', 'test', 'live'],
    service: 'romania',
    tests,
  },
  {
    path: '/serbian/lat',
    runforEnv: ['local', 'test', 'live'],
    service: 'serbian',
    variant: 'lat',
    tests,
  },
  {
    path: '/serbian/cyr',
    runforEnv: ['local', 'test', 'live'],
    service: 'serbian',
    variant: 'cyr',
    tests,
  },
  {
    path: '/tamil',
    runforEnv: ['local', 'test', 'live'],
    service: 'tamil',
    tests,
  },
  {
    path: '/uzbek/lat',
    runforEnv: ['local', 'test', 'live'],
    service: 'uzbek',
    variant: 'lat',
    tests,
  },
  {
    path: '/uzbek/cyr',
    runforEnv: ['local', 'test', 'live'],
    service: 'uzbek',
    variant: 'cyr',
    tests,
  },
];

const atiAnalyticsNavigationComponentTests = [
  assertPageView,
  assertScrollableNavigationComponentView,
  assertScrollableNavigationComponentClick,
  assertDropdownNavigationComponentView,
  assertDropdownNavigationComponentClick,
];

const atiAnalyticsTestSuites = [
  {
    path: '/afrique',
    runforEnv: ['local', 'test'],
    service: 'afrique',
    pageIdentifier: 'afrique.page',
    siteId: 3,
    applicationType: 'responsive',
    contentType: 'index-home',
    tests: [
      assertPageView,
      assertBillboardComponentView,
      assertBillboardComponentClick,
    ],
  },
  {
    path: '/dari',
    runforEnv: ['local', 'test'],
    service: 'dari',
    pageIdentifier: 'dari.page',
    siteId: 142,
    applicationType: 'responsive',
    contentType: 'index-home',
    tests: [...atiAnalyticsNavigationComponentTests],
  },
  {
    path: '/kyrgyz',
    runforEnv: ['local', 'live'],
    service: 'kyrgyz',
    pageIdentifier: 'kyrgyz.page',
    siteId: 58,
    applicationType: 'responsive',
    contentType: 'index-home',
    tests: [
      ...atiAnalyticsNavigationComponentTests,
      assertMessageBannerComponentView,
      assertMessageBannerComponentClick,
      // Commenting out to silence failing tests caused by truncated ATI responses
      // assertMostReadComponentView,
      // assertMostReadComponentClick,
    ],
  },
  {
    path: '/magyarul',
    runforEnv: ['local', 'test', 'live'],
    service: 'magyarul',
    pageIdentifier: 'magyarul.page',
    siteId: 134,
    applicationType: 'responsive',
    contentType: 'index-home',
    tests: [assertPageView],
  },
  {
    path: '/marathi',
    runforEnv: ['local', 'live'],
    service: 'marathi',
    pageIdentifier: 'marathi.page',
    siteId: 59,
    applicationType: 'responsive',
    contentType: 'index-home',
    tests: [
      assertResonancePageView,
      assertScrollableNavigationResonanceComponentView,
      assertScrollableNavigationResonanceComponentClick,
      assertDropdownNavigationResonanceComponentView,
      assertDropdownNavigationResonanceComponentClick,
    ],
  },
  {
    path: '/pashto',
    runforEnv: ['local', 'live'],
    service: 'pashto',
    pageIdentifier: 'pashto.page',
    siteId: 68,
    applicationType: 'responsive',
    contentType: 'index-home',
    tests: [
      assertPageView,
      assertRadioScheduleComponentView,
      assertRadioScheduleComponentClick,
    ],
  },
  {
    path: '/portuguese',
    runforEnv: ['local'],
    service: 'portuguese',
    pageIdentifier: 'portuguese.page',
    siteId: 33,
    applicationType: 'responsive',
    contentType: 'index-home',
    tests: [
      assertPageView,
      assertPortraitVideoCarouselComponentView,
      assertPortraitVideoModalComponentView,
    ],
  },
  {
    path: '/romania',
    runforEnv: ['local', 'test', 'live'],
    service: 'romania',
    pageIdentifier: 'romania.page',
    siteId: 136,
    applicationType: 'responsive',
    contentType: 'index-home',
    tests: [assertPageView],
  },
  {
    path: '/serbian/lat',
    runforEnv: ['local', 'test', 'live'],
    service: 'serbian',
    pageIdentifier: 'serbianlat.page',
    siteId: 81,
    applicationType: 'responsive',
    contentType: 'index-home',
    tests: [
      assertPageView,
      assertMostReadComponentView,
      assertMostReadComponentClick,
    ],
  },
  {
    path: '/uzbek/cyr',
    runforEnv: ['test', 'live'],
    service: 'uzbek',
    pageIdentifier: 'uzbekcyr.page',
    siteId: 96,
    applicationType: 'responsive',
    contentType: 'index-home',
    tests: [
      assertPageView,
      assertMessageBannerComponentView,
      assertMessageBannerComponentClick,
      assertMostReadComponentView,
    ],
  },
] as unknown as TestDataType[];

let smokeTests: typeof testSuites = [];

// TEMP: Disable homepage smoke tests on the test environment due to flakiness
if (Cypress.env('SMOKE')) {
  smokeTests = testSuites.map(testSuite => {
    return {
      ...testSuite,
      runforEnv: testSuite.runforEnv.filter(env => env !== 'test'),
    };
  });
}

const atiAnalyticsLiteTestSuites = atiAnalyticsTestSuites.map(testSuite => {
  const excludedLiteTests = [
    assertDropdownNavigationComponentView, // Dropdown navigation removed from all pages, as it requires JS
    assertDropdownNavigationComponentClick, // Dropdown navigation removed from all pages, as it requires JS
    assertScrollableNavigationResonanceComponentView, // Resonance events are not sent on Lite pages
    assertScrollableNavigationResonanceComponentClick,
    assertDropdownNavigationResonanceComponentView,
    assertDropdownNavigationResonanceComponentClick,
  ];

  const liteSiteTests = testSuite.tests.filter(
    test => !excludedLiteTests.includes(test),
  );

  // All lite enabled pages should have the Lite Site Summary component
  liteSiteTests.push(
    assertLiteSiteToMainSiteClick as unknown as TestDataType['tests'][number],
  );

  return {
    ...testSuite,
    path: getPathWithSuffix({ path: testSuite.path, suffix: '.lite' }),
    applicationType: 'lite',
    siteId: testSuite.service === 'magyarul' ? 134 : testSuite.siteId,
    tests: [...liteSiteTests],
  };
}) as unknown as TestDataType[];

runTestsForPage({
  pageType: HOME_PAGE,
  headers: {
    'page-type': 'home',
    'BBC-Adverts': 'true',
  },
  testSuites: Cypress.env('SMOKE') ? smokeTests : testSuites,
});

runTestsForPage({
  pageType: HOME_PAGE,
  testSuites: atiAnalyticsTestSuites,
  testIsolation: true,
});

runTestsForPage({
  pageType: HOME_PAGE,
  testSuites: atiAnalyticsLiteTestSuites,
});
