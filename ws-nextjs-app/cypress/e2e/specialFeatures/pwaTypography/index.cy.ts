import getAppEnv from '../../../support/helpers/getAppEnv';

// Run against the checked-out build until the offline typography changes are deployed.
const describeOrSkip = getAppEnv() === 'local' ? describe : describe.skip;

describeOrSkip('PWA typography on offline pages', () => {
  it('uses the PWA font on the iOS standalone Pidgin offline page', () => {
    cy.visit('/pidgin/offline', {
      onBeforeLoad(window) {
        Object.defineProperty(window.navigator, 'standalone', {
          configurable: true,
          value: true,
        });
      },
    });

    cy.window().its('navigator.standalone').should('equal', true);
    cy.get('html').should('have.attr', 'data-is-ios-standalone', 'true');
    cy.get('[data-error-main-heading]').should(heading => {
      const { fontFamily, fontWeight } = window.getComputedStyle(heading[0]);

      expect(fontFamily).to.contain('ReithSerif');
      expect(fontWeight).to.equal('500');
    });
  });

  it('keeps the standard Pidgin offline page on its service font', () => {
    cy.visit('/pidgin/offline');

    cy.get('html').should('not.have.attr', 'data-is-ios-standalone');
    cy.get('[data-error-main-heading]').should(heading => {
      const { fontFamily } = window.getComputedStyle(heading[0]);

      expect(fontFamily).not.to.contain('ReithSerif');
    });
  });
});
