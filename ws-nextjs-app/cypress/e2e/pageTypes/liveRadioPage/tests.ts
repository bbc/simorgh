/* eslint-disable import/prefer-default-export */

import chartbeatTests from '../../../support/helpers/chartbeatTests';

// TODO: WS-3690 - Only read `curations` once all services use TIPO data
const getRadioScheduleData = pageData =>
  pageData?.radioScheduleData ??
  pageData?.curations?.find(({ radioSchedule }) => radioSchedule)
    ?.radioSchedule;

// For testing features that may differ across services but share a common logic e.g. translated strings.
export default ({ service, pageType }) =>
  describe(`Tests for ${service} ${pageType}`, () => {
    beforeEach(() => {
      cy.fetchToggles(service);
    });
    describe('LinkedData', () => {
      // will be addressed by this https://github.com/bbc/simorgh/issues/3117
      it.skip('should include mainEntityOfPage in the LinkedData', () => {
        cy.get('script[type="application/ld+json"]')
          .should('contain', 'mainEntityOfPage')
          .and('contain', 'headline');
      });
    });

    describe(
      'Audio Player',
      {
        retries: 3,
      },
      () => {
        it('should render a valid media player', () => {
          cy.get('[data-e2e="media-loader__container"]').should('exist');
        });
      },
    );

    chartbeatTests();

    describe('Radio Schedule', () => {
      it('should be displayed if there is enough schedule data', function test() {
        cy.fixture(`toggles/${service}.json`).then(toggles => {
          const scheduleIsEnabled = toggles?.liveRadioSchedule?.enabled;
          cy.log(
            `Live Radio Page configured for Radio Schedule? ${scheduleIsEnabled}`,
          );

          if (scheduleIsEnabled) {
            cy.getPageDataFromWindow().then(pageData => {
              if (getRadioScheduleData(pageData)) {
                cy.log('Schedule has enough data');
                cy.get('[data-e2e=radio-schedule]').should('exist');
              }
            });
          } else {
            cy.get('[data-e2e=radio-schedule]').should('not.exist');
            cy.log('Radio schedule is not toggled on for this service');
          }
        });
      });
    });
  });
