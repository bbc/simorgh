import { PageTypes } from '#app/models/types/global';
import assertPageWeight from './assertions/liteSiteWeight';
import runTestsForPage, {
  TestDataType,
} from '../../../support/helpers/runTestsForPage';
import {
  articleRelatedTestSuites,
  LiteSiteTestSuite,
  testSuites,
} from './pageSuites';

const tests = [assertPageWeight];

const addTests = (suites: LiteSiteTestSuite[]) =>
  suites.map(suite => ({
    ...suite,
    tests,
  })) as unknown as TestDataType[];

runTestsForPage({
  testSuites: addTests(testSuites),
  testIsolation: true,
  pageType: 'all' as PageTypes,
  skipInitialVisit: true,
});

runTestsForPage({
  testSuites: addTests(articleRelatedTestSuites),
  testIsolation: true,
  pageType: 'all' as PageTypes,
  skipInitialVisit: true,
});
