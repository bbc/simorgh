import { expect, test } from '@playwright/test';
import { appEnvFromProcess } from '../../utilities/env';

// Production builds only give React's error code. See https://react.dev/errors/418
const HYDRATION_ERROR = /Minified React error #4(18|19|2[1-5])\b|hydrat/i;

const COMPONENTS = {
  uploader: 'section[aria-labelledby="Get-in-touch"]',
  recommendations: '[data-e2e="recommendations-wrapper"]',
  htmlEmbed: '[data-testid="embed"]',
  socialEmbeds: '[data-testid="social-embed-fallback-title"]',
  featuresPromos: '[data-testid^="frosted-promo-"]',
};

test.describe('Hydration of nested dynamic components', () => {
  test.skip(appEnvFromProcess !== 'local', 'Uses local fixtures');

  (
    [
      {
        path: '/news/articles/cgrj2g29kzxo',
        components: ['uploader', 'recommendations', 'featuresPromos'],
      },
      {
        path: '/hindi/articles/c9w59wnx27ro',
        components: ['recommendations', 'htmlEmbed', 'featuresPromos'],
      },
      {
        path: '/news/articles/c0g992jmmkko',
        components: ['featuresPromos'],
      },
      // Optimo articles and CPS stories use different page entries, and each imports
      // the dynamic components separately
      {
        path: '/kyrgyz/23292889',
        components: ['socialEmbeds', 'featuresPromos'],
      },
    ] as const
  ).forEach(({ path, components }) => {
    test(`${path} hydrates its ${components.join(', ')}`, async ({
      page,
      baseURL,
    }) => {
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

      await Promise.all(
        components.map(component =>
          expect(
            page.locator(COMPONENTS[component]).first(),
            `${component} should render`,
          ).toBeVisible(),
        ),
      );

      // The promo only swaps its static panel for the frosted one on the client
      const promo = page.locator(COMPONENTS.featuresPromos).first();
      await promo.scrollIntoViewIfNeeded();
      await expect(
        promo.getByTestId('frosted-glass-lazyload-placeholder'),
      ).toHaveCount(0);
    });
  });
});
