import { expect, test } from '@playwright/test';

import { appEnvFromProcess } from '../../utilities/env';

test.describe('Text service typography', () => {
  test.skip(appEnvFromProcess !== 'local', 'Uses local article fixtures');

  [
    {
      service: 'arabic',
      articleId: 'c1er5mjnznzo',
      fontFamily: 'BBC Reith Qalam',
      direction: 'rtl',
      lineHeights: ['22px', '22px'],
    },
    {
      service: 'mundo',
      articleId: 'ce42wzqr2mko',
      fontFamily: 'ReithSans',
      direction: 'ltr',
      lineHeights: ['20px', '18px'],
    },
  ].forEach(({ service, articleId, fontFamily, direction, lineHeights }) => {
    [320, 600].forEach((width, index) => {
      test(`${service} caption at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        const response = await page.goto(`/${service}/articles/${articleId}`);
        expect(response?.status()).toBe(200);

        const caption = page
          .locator('figcaption')
          .filter({ has: page.getByTestId('caption-paragraph') })
          .first();

        await expect(caption).toBeVisible();
        await expect(caption).toHaveCSS('font-family', new RegExp(fontFamily));
        await expect(caption).toHaveCSS(
          'font-size',
          index === 0 ? '15px' : '14px',
        );
        await expect(caption).toHaveCSS('line-height', lineHeights[index]);
        await expect(caption).toHaveCSS('direction', direction);
      });
    });
  });
});
