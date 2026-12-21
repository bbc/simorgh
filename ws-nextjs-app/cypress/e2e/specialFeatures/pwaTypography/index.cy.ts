describe('PWA typography on offline pages', () => {
  it('uses the PWA font on the iOS standalone Pidgin offline page', () => {
    cy.visit('/pidgin/offline', {
      onBeforeLoad(window) {
        Object.defineProperty(window.navigator, 'standalone', {
          configurable: true,
          value: true,
        });
      },
    });

    cy.get('html').should('have.attr', 'data-is-pwa', 'true');
    cy.get('[data-error-main-heading]').should(heading => {
      const { fontFamily, fontWeight } = window.getComputedStyle(heading[0]);

      expect(fontFamily).to.contain('ReithSerif');
      expect(fontWeight).to.equal('500');
    });
  });
});
