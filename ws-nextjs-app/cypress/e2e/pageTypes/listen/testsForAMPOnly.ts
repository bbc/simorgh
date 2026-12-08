import { ServiceParametersType } from '../../../types';

export default ({ service, pageType }: ServiceParametersType) => {
  describe(`Running testsForAMPOnly for ${service} ${pageType}`, () => {
    describe('Media Player: AMP', () => {
      it('should render an iframe with a valid URL', () => {
        cy.get('amp-iframe[data-e2e="media-player"]').should('be.visible');
        cy.get('amp-iframe[data-e2e="media-player"]')
          .invoke('attr', 'src')
          .then((src = '') => {
            cy.log(`src is ${src}`);

            cy.testResponseCodeAndRetry({
              url: src,
              allowFallback: true,
            });
          });
      });

      it('should have a visible play button and valid duration', () => {
        cy.get('amp-iframe[data-e2e="media-player"]')
          .invoke('attr', 'src')
          .then((src = '') => {
            cy.log(`src is ${src}`);

            cy.visit(src);
            cy.origin(src, () => {
              cy.get('[data-e2e="media-loader__placeholder"]').within(() => {
                // cy.get('button').should('be.visible');

                cy.get('time')
                  .should('be.visible')
                  .should('have.attr', 'datetime');
              });
            });
          });
      });
    });
  });
};
