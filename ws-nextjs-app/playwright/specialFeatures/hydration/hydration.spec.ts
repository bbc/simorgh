import { expect, test } from '@playwright/test';
import { appEnvFromProcess } from '../../utilities/env';

// Production builds only give React's error code. See https://react.dev/errors/418
const HYDRATION_ERROR = /Minified React error #4(18|19|2[1-5])\b|hydrat/i;

test.describe('Hydration of nested dynamic components', () => {
  test.skip(appEnvFromProcess !== 'local', 'Uses local article fixtures');

  [
    {
      path: '/news/articles/cgrj2g29kzxo',
      components: 'uploader embed and recommendations',
    },
    {
      path: '/hindi/articles/c9w59wnx27ro',
      components: 'recommendations and features promos',
    },
    {
      path: '/news/articles/c0g992jmmkko',
      components: 'features promos',
    },
  ].forEach(({ path, components }) => {
    test(`${path} hydrates its ${components}`, async ({ page, baseURL }) => {
      const hydrationErrors: string[] = [];
      page.on('pageerror', ({ message }) => {
        if (HYDRATION_ERROR.test(message)) hydrationErrors.push(message);
      });

      // Third-party scripts are slow and can change the page before it hydrates
      await page.route(
        url => url.origin !== new URL(baseURL as string).origin,
        route => route.abort(),
      );

      const response = await page.goto(path);
      expect(response?.status()).toBe(200);

      await page.waitForFunction(() =>
        Object.keys(document.getElementById('__next') ?? {}).some(key =>
          key.startsWith('__reactContainer'),
        ),
      );
      await page.waitForLoadState('networkidle');

      expect(hydrationErrors).toEqual([]);
    });
  });
});
