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
import {
  aggregateRunsByPath,
  getMedian,
  getPageRows,
} from './summariseMeasurements';
import roundTo2Decimals from './helpers/roundTo2Decimals';
import toCsv from './helpers/toCsv';

const isMeasurementEnabled =
  `${Cypress.env('LITE_SITE_WEIGHT_MEASUREMENT')}` === 'true';

const measurementRuns = Math.max(
  1,
  Math.floor(Number(Cypress.env('MEASUREMENT_RUNS'))) || 1,
);

const tests = [measureLiteSiteWeight];

const addTests = (suites: LiteSiteTestSuite[]) =>
  suites.map(suite => ({
    ...suite,
    tests,
  })) as unknown as TestDataType[];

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
  Array.from({ length: measurementRuns }).forEach(() => {
    [
      testSuites,
      articleRelatedTestSuites,
      resonanceMeasurementTestSuites,
    ].forEach(suites =>
      runTestsForPage({
        testSuites: addTests(suites),
        pageType: 'all' as PageTypes,
        skipInitialVisit: true,
        testIsolation: true,
      }),
    );
  });

  after(() => {
    const pages = aggregateRunsByPath(measurements);
    const pageRows = getPageRows(pages);
    const summaryRows = [
      ...getSummaryRows('All pages', pages),
      ...Array.from(new Set(pages.map(({ pageType }) => pageType))).flatMap(
        pageType =>
          getSummaryRows(
            `${pageType}`,
            pages.filter(measurement => measurement.pageType === pageType),
          ),
      ),
    ];

    const label = [
      Cypress.env('MEASUREMENT_LABEL'),
      Cypress.env('ONLY_SERVICE'),
      new Date().toISOString().replace(/[:.]/g, '-'),
    ]
      .filter(Boolean)
      .join('-');
    const outputPath = `cypress/results/liteSiteWeight/${label}`;

    cy.writeFile(`${outputPath}-pages.csv`, toCsv(pageRows));
    cy.writeFile(`${outputPath}-summary.csv`, toCsv(summaryRows));

    cy.task(
      'log',
      `Lite site weight results (median of ${measurementRuns} run(s)) written to ws-nextjs-app/${outputPath}-pages.csv and -summary.csv`,
    );
  });
} else {
  describe.skip('Lite site weight measurement', () => {
    it('is opt-in via LITE_SITE_WEIGHT_MEASUREMENT=true', () => {
      cy.log('Set LITE_SITE_WEIGHT_MEASUREMENT=true to run this spec');
    });
  });
}
