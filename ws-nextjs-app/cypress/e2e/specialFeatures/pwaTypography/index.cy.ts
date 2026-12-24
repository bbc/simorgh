import getAppEnv from '../../../support/helpers/getAppEnv';

// Run against the checked-out build until the offline typography changes are deployed.
const describeOrSkip = getAppEnv() === 'local' ? describe : describe.skip;

describeOrSkip('Typography on offline pages', () => {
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
    cy.get('h1#content').should(heading => {
      const { fontFamily, fontWeight } = window.getComputedStyle(heading[0]);

      expect(fontFamily).to.contain('ReithSerif');
      expect(fontWeight).to.equal('500');
    });
  });

  it('keeps the standard Pidgin offline page on its service font', () => {
    cy.visit('/pidgin/offline');

    cy.get('html').should('not.have.attr', 'data-is-ios-standalone');
    cy.get('h1#content').should(heading => {
      const { fontFamily } = window.getComputedStyle(heading[0]);

      expect(fontFamily).not.to.contain('ReithSerif');
    });
  });

  it('uses its responsive defaults when service typography tokens are unavailable', () => {
    cy.viewport(375, 800);
    cy.visit('/pidgin/offline');

    cy.document().then(document => {
      const removeVariableDeclarations = (rules: CSSRuleList) => {
        Array.from(rules).forEach(rule => {
          if (rule.type === CSSRule.STYLE_RULE) {
            const styleRule = rule as CSSStyleRule;
            [
              'font-family',
              'font-size',
              'font-style',
              'font-weight',
              'line-height',
            ].forEach(property => {
              if (styleRule.style.getPropertyValue(property).includes('var(')) {
                styleRule.style.removeProperty(property);
              }
            });
          } else if ('cssRules' in rule) {
            removeVariableDeclarations((rule as CSSGroupingRule).cssRules);
          }
        });
      };

      Array.from(document.styleSheets).forEach(stylesheet =>
        removeVariableDeclarations(stylesheet.cssRules),
      );
    });

    cy.get('[data-e2e="status-code"]').should(statusCode => {
      const { fontSize, lineHeight, fontWeight } = window.getComputedStyle(
        statusCode[0],
      );

      expect(fontSize).to.equal('22px');
      expect(lineHeight).to.equal('26px');
      expect(fontWeight).to.equal('600');
    });

    cy.get('h1#content').should(heading => {
      const { fontFamily, fontSize, lineHeight, fontWeight } =
        window.getComputedStyle(heading[0]);

      expect(fontFamily).to.contain('ReithSerif');
      expect(fontSize).to.equal('32px');
      expect(lineHeight).to.equal('36px');
      expect(fontWeight).to.equal('500');
    });
  });
});
