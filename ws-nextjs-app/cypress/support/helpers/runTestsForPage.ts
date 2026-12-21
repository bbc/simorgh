/* eslint-disable import/no-relative-packages */
import { PageTypes } from '#app/models/types/global';
import handleContinueReadingButton from './handleContinueReadingButton';
import { ServiceParametersType } from '../../types';
import getOptimizelyKey from './getOptimizelyKey';

type TestType = (props: ServiceParametersType) => void;

export type TestDataType = {
  path: string;
  tests: TestType[];
  runforEnv: string[];
  service: string;
  id?: string;
  pageType?: PageTypes;
  variant?: string;
  otherVariant?: string;
  headers?: Record<string, string>;
  contentType?: string;
  applicationType?: string;
  siteId?: number;
  pageIdentifier?: string;
  headers?: Record<string, string>;
};

type FunctionProps = {
  pageType: PageTypes;
  testSuites: TestDataType[];
  beforeAll?: (() => void)[];
  beforeEachFns?: (() => void)[];
  failOnStatusCode?: boolean;
  testIsolation?: boolean;
  deleteServiceWorker?: boolean;
  headers?: Record<string, string>;
  clearCache?: boolean;
};

export default ({
  pageType,
  testSuites,
  beforeAll = [],
  beforeEachFns = [],
  failOnStatusCode = true,
  testIsolation = false,
  deleteServiceWorker = false,
  headers,
  clearCache,
}: FunctionProps) => {
  const serviceToRun = Cypress.env('ONLY_SERVICE');

  let testSuitesToRun = testSuites;
  if (serviceToRun) {
    testSuitesToRun = testSuites.filter(
      ({ service }) => service === serviceToRun,
    );
  }

  testSuitesToRun.forEach(testData => {
    const {
      path,
      tests,
      runforEnv,
      headers: testHeaders,
      ...params
    } = testData;

    const cypressEnv = Cypress.env('APP_ENV');

    if (runforEnv.includes(cypressEnv)) {
      describe(
        `${Cypress.config().baseUrl}${path}`,
        { testIsolation, retries: 1 },
        () => {
          before(() => {
            beforeAll.forEach(runBeforeAll => runBeforeAll());

            // Potential fix for a11y tests causing a 'Failed to register a ServiceWorker: The document is in an invalid state.' error.
            const removeServiceWorker = (win: Window) => {
              if (win.navigator.serviceWorker) {
                win.navigator.serviceWorker
                  .getRegistrations()
                  .then(registrations => {
                    for (let i = 0; i < registrations.length; i += 1) {
                      const registration = registrations[i];
                      registration.unregister();
                    }
                  });
              }
            };

            if (clearCache) {
              cy.clearLocalStorage();
            }

            cy.visit(path, {
              failOnStatusCode,
              ...(deleteServiceWorker && { onBeforeLoad: removeServiceWorker }),
              ...((headers || testHeaders) && {
                headers: { ...headers, ...testHeaders },
              }),
            });
          });

          beforeEach(() => {
            // This is a special case to reveal the article before any other test runs
            handleContinueReadingButton();

            beforeEachFns.forEach(runBeforeEach => runBeforeEach());

            cy.intercept(
              {
                url: `https://cdn.optimizely.com/datafiles/${getOptimizelyKey()}.json`,
              },
              request => {
                request.reply({ statusCode: 404 });
              },
            ).as('disable-optimizely');
          });

          const testParams = {
            path,
            pageType,
            headers: testHeaders,
            ...params,
          } as ServiceParametersType;
          tests.forEach(test => {
            test(testParams);
          });
        },
      );
    }
  });
};
