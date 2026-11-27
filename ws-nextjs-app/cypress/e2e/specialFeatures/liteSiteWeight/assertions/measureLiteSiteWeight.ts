/* eslint-disable import/no-relative-packages */
import { ServiceParametersType } from '../../../../types';
import interceptGetRequests from '../helpers/interceptGetRequests';
import formatTableData from '../helpers/formatTableData';
import getTotalPageSize from '../helpers/getTotalPageSize';
import roundTo2Decimals from '../helpers/roundTo2Decimals';
import waitForNetworkToSettle from '../helpers/waitForNetworkToSettle';
import { measurements } from '../measurementResults';

export default ({ path, pageType, headers }: ServiceParametersType) => {
  const measuredPageType = pageType ?? 'Unknown';

  describe('', () => {
    let localRequests = [] as Request[];
    let liveRequests = [] as Request[];

    before(() => {
      Cypress.automation('remote:debugger:protocol', {
        command: 'Network.setCacheDisabled',
        params: { cacheDisabled: true },
      });
      cy.clearCookies();
      cy.clearLocalStorage();

      interceptGetRequests(localRequests);
      cy.visit(path, {
        ...(headers && { headers }),
      });
      waitForNetworkToSettle();
    });

    afterEach(() => {
      localRequests = [];
      liveRequests = [];
    });

    it(`measures ${measuredPageType} page weight`, () => {
      getTotalPageSize(localRequests, headers).then(
        ({ totalSize: localPageWeight, requestSizes: localRequestSizes }) => {
          interceptGetRequests(liveRequests);
          cy.visit(`https://www.bbc.com${path}`, {
            ...(headers && { headers }),
          });
          waitForNetworkToSettle();

          getTotalPageSize(liveRequests, headers).then(
            ({ totalSize: livePageWeight, requestSizes: liveRequestSizes }) => {
              const percentageIncrease =
                ((localPageWeight - livePageWeight) / livePageWeight) * 100;

              measurements.push({
                path,
                pageType: measuredPageType,
                localPageWeight,
                livePageWeight,
                localRequestCount: localRequestSizes.length,
                liveRequestCount: liveRequestSizes.length,
              });

              cy.task('log', 'Local request sizes:');
              cy.task('table', formatTableData(localRequestSizes));
              cy.task('log', 'Live request sizes:');
              cy.task('table', formatTableData(liveRequestSizes));
              cy.task('table', [
                {
                  URL: `${Cypress.config().baseUrl}${path}`,
                  'Page Type': measuredPageType,
                  'Local (KB)': localPageWeight,
                  'Live (KB)': livePageWeight,
                  'Delta (KB)': roundTo2Decimals(
                    localPageWeight - livePageWeight,
                  ),
                  'Increase (%)': roundTo2Decimals(percentageIncrease),
                  'Local Requests': localRequestSizes.length,
                  'Live Requests': liveRequestSizes.length,
                },
              ]);
            },
          );
        },
      );
    });
  });
};
