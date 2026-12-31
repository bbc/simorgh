/* eslint-disable no-unused-expressions */
import SERVICES from '#app/lib/config/services';

const SERVICES_PATTERN = SERVICES.join('|');

export default () => {
  const appOrigin = new URL(Cypress.config('baseUrl')).origin;
  const escapedAppOrigin = appOrigin.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const validHrefRegex = new RegExp(
    `^(?:https://www\\.bbc\\.com|${escapedAppOrigin})/(?:${SERVICES_PATTERN}|usingthebbc/[^/]+(?:/.*)?|programmes/[a-z0-9]{8,15})(?:/.*)?(?:[?#].*)?$`,
  );

  it('all links within <main> element should be a valid World Service URL', () => {
    cy.get('main')
      .find(`a[href^="https://www.bbc.com"], a[href^="${appOrigin}"]`)
      .each($tag => {
        const href = $tag.attr('href');

        expect(href).to.exist;
        expect(href).to.not.be.empty;
        expect(href).to.match(validHrefRegex);
      });
  });
};
