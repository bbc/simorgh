import appConfig from '#utilities/serviceConfigs';
import SERVICES_WITH_LITE_SWITCH from '#app/components/LiteSwitch/config';
import { ServiceParametersType } from '../../../types';

export const hasInformationPageLinkTranslation = ({
  service,
  variant = 'default',
}: ServiceParametersType) => {
  return appConfig[service][variant]?.translations?.liteSite
    ?.informationPageLink;
};

export default ({
  service,
  pageType,
  variant,
  path,
}: ServiceParametersType) => {
  const isSwitchToCanonical = SERVICES_WITH_LITE_SWITCH.includes(service);
  const containerSelector = isSwitchToCanonical
    ? 'a[data-e2e="switch-to-main-site"]'
    : '[data-e2e="to-main-site"]';
  const linkSelector = isSwitchToCanonical
    ? containerSelector
    : `${containerSelector} a`;

  describe(`Running testsForLiteOnly for ${service} ${pageType}`, () => {
    describe('Lite Site Summary', () => {
      it('Clicking the link to the main site should navigate to canonical site', () => {
        cy.get(linkSelector)
          .should('have.attr', 'href')
          .then($href => {
            cy.get(linkSelector).click();
            cy.url().should('eq', $href).should('not.contain', '.lite');
          });
        cy.go('back');
      });
      if (
        !isSwitchToCanonical &&
        hasInformationPageLinkTranslation({ service, variant })
      ) {
        it('Clicking the link to the Information page should navigate to lite site', () => {
          cy.visit(path);
          cy.get('[data-e2e="information-page"] a')
            .should('have.attr', 'href')
            .then($href => {
              cy.get('[data-e2e="information-page"] a').click();
              cy.url().should('eq', $href);
            })
            .and('contain', '.lite');
          cy.go('back');
        });
      }
    });
  });
};
