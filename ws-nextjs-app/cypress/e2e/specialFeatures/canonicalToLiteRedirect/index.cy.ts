import getAppEnv from '../../../support/helpers/getAppEnv';

const CANONICAL_ARTICLE_PATH = '/mundo/articles/cddylv9g8z0o';
const LITE_ARTICLE_PATH = `${CANONICAL_ARTICLE_PATH}.lite`;
const SEND_LINK = 'a[href*="/send/u"]';

const getPathname = ($link: JQuery<HTMLElement>): string =>
  new URL($link.prop('href')).pathname;

const visitOn2GConnection = (path: string) =>
  cy.visit(path, {
    onBeforeLoad: win => {
      Object.defineProperty(win.navigator, 'connection', {
        value: { effectiveType: '2g' },
      });
      win.localStorage.removeItem('isOptedIntoLiteRedirect');
    },
  });

const describeOnLocal = getAppEnv() === 'local' ? describe : describe.skip;

describeOnLocal('Canonical to Lite redirect on a 2G connection', () => {
  it('should stay on the canonical send page after following a send link from a Lite page', () => {
    cy.visit(LITE_ARTICLE_PATH);

    cy.get(SEND_LINK).each($link => {
      expect(getPathname($link)).not.to.match(/\.lite$/);
    });

    cy.get(`footer ${SEND_LINK}`).then($link => {
      const sendPagePath = getPathname($link);

      visitOn2GConnection(sendPagePath);

      cy.location('pathname').should('eq', sendPagePath);
    });
  });

  it('should redirect an article to Lite', () => {
    visitOn2GConnection(CANONICAL_ARTICLE_PATH);

    cy.location('pathname').should('eq', LITE_ARTICLE_PATH);
  });
});
