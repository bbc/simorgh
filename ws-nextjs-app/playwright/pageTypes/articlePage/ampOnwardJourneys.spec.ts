import { expect, test, type Locator } from '@playwright/test';
import pidginArticle from '#data/pidgin/articles/ce9wk6glg4lo.json';
import pidginMedia from '#data/pidgin/articles/cw0x29n2pvqo.json';
import { baseURL, shouldRunForEnv } from '../../utilities/env';

const expandListIfNeeded = async (list: Locator) => {
  const overflow = list.locator('[overflow]');
  await expect(list.locator('section').first()).toBeAttached();
  await expect
    .poll(async () => {
      const expanded = await list.evaluate(
        element => element.clientHeight >= element.scrollHeight,
      );
      return expanded || overflow.isVisible();
    })
    .toBe(true);
  if (await overflow.isVisible()) await overflow.click();
  await expect
    .poll(() =>
      list.evaluate(element => element.clientHeight >= element.scrollHeight),
    )
    .toBe(true);
};

test.describe('AMP article onward journeys', () => {
  test.use({ serviceWorkers: 'block' });
  test.setTimeout(60_000);

  test('fetches and renders article journeys from the BFF', async ({
    page,
  }) => {
    test.skip(!shouldRunForEnv(['local']));

    const { topStories, features, mostRead } = pidginArticle.data.secondaryData;
    const requests: string[] = [];

    await page.route('**/fd/simorgh-bff?*', async route => {
      const url = new URL(route.request().url());
      const journey = url.searchParams.get('onwardJourney') ?? '';
      requests.push(journey);

      await route.fulfill({
        headers: { 'Access-Control-Allow-Origin': '*' },
        json: {
          data:
            journey === 'topStoriesAndFeatures'
              ? { topStories, features }
              : mostRead,
        },
      });
    });

    const response = await page.goto(
      `${baseURL}/pidgin/articles/ce9wk6glg4lo.amp`,
      { waitUntil: 'domcontentloaded' },
    );
    expect(response?.status()).toBe(200);
    const html = await response?.text();
    expect(html).not.toContain(
      'Nnamdi Kanu deny responsibility for wetin happun for Lagos during EndSARS protest - DSS video',
    );

    await page.locator('#amp-secondary-column-data').scrollIntoViewIfNeeded();
    await expect
      .poll(() => requests.includes('topStoriesAndFeatures'))
      .toBe(true);
    const secondaryList = page.locator('#amp-secondary-column-data amp-list');
    await expandListIfNeeded(secondaryList);
    await expect(
      page.locator('#amp-secondary-column-data').getByRole('link', {
        name: 'Nnamdi Kanu deny responsibility for wetin happun for Lagos during EndSARS protest - DSS video',
      }),
    ).toBeVisible();
    await expect(
      page.locator('#amp-secondary-column-data').getByRole('link', {
        name: 'AI version of dead man address im killer for court during sentencing',
      }),
    ).toBeVisible();
    await expect.poll(() => requests.includes('mostRead')).toBe(true);
    await expect(
      page
        .locator(
          'amp-list[src="amp-script:amp-recommendations-data.getRemoteData"]',
        )
        .getByRole('link', {
          name: 'Prime Minister Mark Carney plan for Canada Immigration',
        }),
    ).toBeVisible();
  });

  test('fetches latest media for AMP media articles', async ({ page }) => {
    test.skip(!shouldRunForEnv(['local']));

    const requests: URL[] = [];
    await page.route('**/fd/simorgh-bff?*', async route => {
      requests.push(new URL(route.request().url()));
      await route.fulfill({
        headers: { 'Access-Control-Allow-Origin': '*' },
        json: {
          data: { ...pidginMedia.data.secondaryData.latestMedia },
        },
      });
    });

    const response = await page.goto(
      `${baseURL}/pidgin/articles/cvpde7nqj92o.amp`,
      { waitUntil: 'domcontentloaded' },
    );
    expect(response?.status()).toBe(200);
    await page.locator('#amp-latest-media-data').scrollIntoViewIfNeeded();

    await expandListIfNeeded(
      page.locator(
        'amp-list[src="amp-script:amp-latest-media-data.getRemoteData"]',
      ),
    );
    await expect(
      page.getByRole('link', {
        name: 'How to vote for Nigeria general election',
      }),
    ).toBeVisible();
    expect(
      requests.some(
        url =>
          url.searchParams.get('onwardJourney') === 'latestMedia' &&
          !url.searchParams.has('id') &&
          url.searchParams.get('service') === 'pidgin',
      ),
    ).toBe(true);
  });

  test('keeps the article readable when an AMP journey request fails', async ({
    page,
  }) => {
    test.skip(!shouldRunForEnv(['local']));

    let requested = false;
    await page.route('**/fd/simorgh-bff?*', async route => {
      requested = true;
      await route.abort('failed');
    });

    const response = await page.goto(
      `${baseURL}/pidgin/articles/ce9wk6glg4lo.amp`,
      { waitUntil: 'domcontentloaded' },
    );
    expect(response?.status()).toBe(200);
    await page.locator('#amp-secondary-column-data').scrollIntoViewIfNeeded();

    await expect.poll(() => requested).toBe(true);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(
      page.getByRole('link', {
        name: 'Nnamdi Kanu deny responsibility for wetin happun for Lagos during EndSARS protest - DSS video',
      }),
    ).toHaveCount(0);
  });
});
