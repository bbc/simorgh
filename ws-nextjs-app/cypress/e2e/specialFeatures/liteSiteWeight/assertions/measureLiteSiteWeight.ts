/* eslint-disable import/no-relative-packages */
import { ServiceParametersType } from '../../../../types';
import interceptGetRequests from '../helpers/interceptGetRequests';
import interceptBeaconRequests, {
  BeaconRequest,
  formatBeaconData,
} from '../helpers/interceptBeaconRequests';
import {
  formatRequestsWithType,
  formatSizeByType,
} from '../helpers/formatRequestBreakdown';
import getTotalPageSize from '../helpers/getTotalPageSize';
import roundTo2Decimals from '../helpers/roundTo2Decimals';
import scrollThroughPage from '../helpers/scrollThroughPage';
import waitForNetworkToSettle from '../helpers/waitForNetworkToSettle';
import { measurements } from '../measurementResults';

export default ({ path, pageType, headers }: ServiceParametersType) => {
  const measuredPageType = pageType ?? 'Unknown';

  describe('', () => {
    let localRequests = [] as Request[];
    let liveRequests = [] as Request[];
    let localBeaconRequests = [] as BeaconRequest[];

    before(() => {
      Cypress.automation('remote:debugger:protocol', {
        command: 'Network.setCacheDisabled',
        params: { cacheDisabled: true },
      });
      cy.clearCookies();
      cy.clearLocalStorage();

      interceptGetRequests(localRequests);
      interceptBeaconRequests(localBeaconRequests);
      cy.visit(path, {
        ...(headers && { headers }),
      });
      waitForNetworkToSettle();
    });

    afterEach(() => {
      localRequests = [];
      liveRequests = [];
      localBeaconRequests = [];
    });

    it(`measures ${measuredPageType} page weight`, () => {
      getTotalPageSize(localRequests, headers).then(
        ({ totalSize: localPageWeight, requestSizes: localRequestSizes }) => {
          // Page weight is captured above before scrolling so it stays comparable with earlier runs
          let beaconRequestsOnLoad = 0;
          cy.then(() => {
            beaconRequestsOnLoad = localBeaconRequests.length;
          });
          scrollThroughPage();
          cy.then(() => {
            cy.task(
              'log',
              `Local beacon requests (POST/PUT): ${beaconRequestsOnLoad} on load, ${localBeaconRequests.length - beaconRequestsOnLoad} after scrolling`,
            );
            if (localBeaconRequests.length) {
              cy.task(
                'table',
                formatBeaconData(localBeaconRequests, beaconRequestsOnLoad),
              );
            }
          });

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
                localBeaconCount: localBeaconRequests.length,
                localBeaconSize: localBeaconRequests.reduce(
                  (total, { size }) => total + size,
                  0,
                ),
              });

              cy.task('log', 'Local request sizes:');
              cy.task('table', formatRequestsWithType(localRequestSizes));
              cy.task('log', 'Local size by type:');
              cy.task('table', formatSizeByType(localRequestSizes));
              cy.task('log', 'Live request sizes:');
              cy.task('table', formatRequestsWithType(liveRequestSizes));
              cy.task('log', 'Live size by type:');
              cy.task('table', formatSizeByType(liveRequestSizes));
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
