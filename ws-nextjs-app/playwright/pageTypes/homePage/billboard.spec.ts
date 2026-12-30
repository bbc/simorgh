import { expect, test } from '@playwright/test';
import { appEnvFromProcess } from '../../utilities/env';

test.describe('Billboard promo images', () => {
  test.skip(appEnvFromProcess !== 'local', 'Uses local home page fixtures');

  [
    { service: 'kyrgyz', billboardId: 'billboard-maximum-2', promos: 1 },
    { service: 'persian', billboardId: 'billboard-maximum-1', promos: 3 },
  ].forEach(({ service, billboardId, promos }) => {
    [375, 800, 1280].forEach(width => {
      test(`${service} ${promos} promo images fill their containers at ${width}px`, async ({
        page,
      }) => {
        await page.setViewportSize({ width, height: 900 });
        const response = await page.goto(`/${service}`);
        expect(response?.status()).toBe(200);

        const images = page
          .getByTestId(billboardId)
          .first()
          .getByTestId('billboard-curation-grid')
          .locator('.promo-image img:not([aria-hidden="true"])');
        await expect(images).toHaveCount(promos);

        await Promise.all(
          (await images.all()).map(async image => {
            await expect(image).toBeVisible();
            const widths = await image.evaluate(element => {
              const container = element.closest('.promo-image');
              if (!container) throw new Error('Promo image container missing');
              return {
                image: element.getBoundingClientRect().width,
                container: container.getBoundingClientRect().width,
              };
            });
            expect(widths.image).toBeGreaterThan(widths.container * 0.9);
          }),
        );
      });
    });
  });
});
