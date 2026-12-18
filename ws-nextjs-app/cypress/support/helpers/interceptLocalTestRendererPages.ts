import getAppEnv from './getAppEnv';

export default () => {
  if (getAppEnv() !== 'local') return;

  cy.intercept(
    {
      method: 'GET',
      url: `${Cypress.config('baseUrl')}/**`,
      query: { renderer_env: 'test' },
    },
    request => {
      if (request.resourceType === 'document') {
        request.reply({
          statusCode: 200,
          headers: { 'content-type': 'text/html' },
          body: '<!doctype html><html><body></body></html>',
        });
      } else {
        request.continue();
      }
    },
  );
};
