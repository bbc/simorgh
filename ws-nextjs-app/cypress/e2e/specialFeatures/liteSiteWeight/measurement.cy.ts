import { PageTypes } from '#app/models/types/global';
import runTestsForPage, {
  TestDataType,
} from '../../../support/helpers/runTestsForPage';
import measureLiteSiteWeight from './assertions/measureLiteSiteWeight';
import {
  articleRelatedTestSuites,
  LiteSiteTestSuite,
  resonanceMeasurementTestSuites,
  testSuites,
} from './pageSuites';
import { LiteSiteMeasurement, measurements } from './measurementResults';
import roundTo2Decimals from './helpers/roundTo2Decimals';

const isMeasurementEnabled =
  `${Cypress.env('LITE_SITE_WEIGHT_MEASUREMENT')}` === 'true';

const tests = [measureLiteSiteWeight];

const addTests = (suites: LiteSiteTestSuite[]) =>
  suites.map(suite => ({
    ...suite,
    tests,
  })) as unknown as TestDataType[];

const getMedian = (values: number[]) => {
  const sortedValues = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sortedValues.length / 2);

  return sortedValues.length % 2 === 0
    ? (sortedValues[middle - 1] + sortedValues[middle]) / 2
    : sortedValues[middle];
};

const getSummaryRows = (
  scope: string,
  pageMeasurements: LiteSiteMeasurement[],
) => {
  if (!pageMeasurements.length) {
    return [];
  }

  const localWeights = pageMeasurements.map(
    ({ localPageWeight }) => localPageWeight,
  );
  const liveWeights = pageMeasurements.map(
    ({ livePageWeight }) => livePageWeight,
  );
  const localAverage =
    localWeights.reduce((total, value) => total + value, 0) /
    localWeights.length;
  const liveAverage =
    liveWeights.reduce((total, value) => total + value, 0) / liveWeights.length;

  return [
    {
      Scope: scope,
      Pages: pageMeasurements.length,
      'Local Average (KB)': roundTo2Decimals(localAverage),
      'Live Average (KB)': roundTo2Decimals(liveAverage),
      'Average Increase (%)': roundTo2Decimals(
        ((localAverage - liveAverage) / liveAverage) * 100,
      ),
      'Local Median (KB)': roundTo2Decimals(getMedian(localWeights)),
      'Live Median (KB)': roundTo2Decimals(getMedian(liveWeights)),
      'Local Minimum (KB)': roundTo2Decimals(Math.min(...localWeights)),
      'Local Maximum (KB)': roundTo2Decimals(Math.max(...localWeights)),
    },
  ];
};

if (isMeasurementEnabled) {
  runTestsForPage({
    testSuites: addTests(testSuites),
    pageType: 'all' as PageTypes,
    skipInitialVisit: true,
    testIsolation: true,
  });

  runTestsForPage({
    testSuites: addTests(articleRelatedTestSuites),
    pageType: 'all' as PageTypes,
    skipInitialVisit: true,
    testIsolation: true,
  });

  runTestsForPage({
    testSuites: addTests(resonanceMeasurementTestSuites),
    pageType: 'all' as PageTypes,
    skipInitialVisit: true,
    testIsolation: true,
  });

  after(() => {
    cy.task('log', 'Lite site weight measurement summary:');
    cy.task('table', getSummaryRows('All pages', measurements));

    const pageTypeSummaries = Array.from(
      new Set(measurements.map(({ pageType }) => pageType)),
    ).flatMap(pageType => {
      const pageTypeMeasurements = measurements.filter(
        measurement => measurement.pageType === pageType,
      );

      return getSummaryRows(`${pageType}`, pageTypeMeasurements);
    });

    cy.task('table', pageTypeSummaries);
  });
} else {
  describe.skip('Lite site weight measurement', () => {
    it('is opt-in via LITE_SITE_WEIGHT_MEASUREMENT=true', () => {
      cy.log('Set LITE_SITE_WEIGHT_MEASUREMENT=true to run this spec');
    });
  });
}
