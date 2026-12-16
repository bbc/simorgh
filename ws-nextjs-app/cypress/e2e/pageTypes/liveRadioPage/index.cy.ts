import runTestsForPage, {
  TestDataType,
} from '../../../support/helpers/runTestsForPage';
import e2eTests from './tests';
import testsForAllPages from '../../testsForAllPages';
import testsForAllCanonicalPages from '../../testsForAllCanonicalPages';
import {
  assertPageView,
  assertResonancePageView,
} from '../../specialFeatures/atiAnalytics/assertions';
import {
  assertRadioScheduleComponentClick,
  assertRadioScheduleComponentView,
} from '../../specialFeatures/atiAnalytics/assertions/radioSchedule';

const pageType = 'liveRadio';

const tests = [e2eTests, testsForAllPages, testsForAllCanonicalPages];

const testSuites = [
  {
    path: '/afrique/bbc_afrique_radio/liveradio',
    service: 'afrique',
    runforEnv: ['local', 'test', 'live'],
    tests,
  },
  {
    path: '/hausa/bbc_hausa_radio/liveradio',
    service: 'hausa',
    runforEnv: ['local', 'test', 'live'],
    tests,
  },
] as TestDataType[];

const atiAnalyticsTestSuites = [
  {
    path: '/hausa/bbc_hausa_radio/liveradio',
    runforEnv: ['local', 'live'],
    service: 'hausa',
    pageIdentifier: 'hausa.bbc_hausa_radio.liveradio.page',
    siteId: 51,
    applicationType: 'responsive',
    contentType: 'player-live',
    tests: [
      assertPageView,
      assertRadioScheduleComponentView,
      assertRadioScheduleComponentClick,
    ],
  },
  {
    path: '/korean/bbc_korean_radio/liveradio',
    runforEnv: ['local', 'live'],
    service: 'korean',
    pageIdentifier: 'korean.bbc_korean_radio.liveradio.page',
    siteId: 57,
    applicationType: 'responsive',
    contentType: 'player-live',
    tests: [assertResonancePageView],
  },
] as TestDataType[];

runTestsForPage({
  pageType,
  testSuites,
});

runTestsForPage({
  pageType: 'liveRadio',
  testSuites: atiAnalyticsTestSuites,
  testIsolation: true,
});
