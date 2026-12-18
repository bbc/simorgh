import type { Page } from '@playwright/test';
import { appEnvFromProcess, baseURL } from './env';

export default async (page: Page) => {
  if (appEnvFromProcess !== 'local') return;

  const { origin } = new URL(baseURL);

  await page.route(
    url =>
      url.origin === origin && url.searchParams.get('renderer_env') === 'test',
    route => {
      if (route.request().resourceType() !== 'document') {
        return route.continue();
      }

      return route.fulfill({
        status: 200,
        contentType: 'text/html',
        body: '<!doctype html><html><body></body></html>',
      });
    },
  );
};
