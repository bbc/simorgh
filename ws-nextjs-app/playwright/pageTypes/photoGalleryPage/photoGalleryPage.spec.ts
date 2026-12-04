import { expect, type Page, test } from '@playwright/test';
import type * as axeCore from 'axe-core';

import { SERVICES_WITH_NEW_NAV } from '#app/components/Navigation/config';
import type { Services } from '#app/models/types/global';
import appConfig from '../../../utilities/serviceConfigs';
import {
  assertDropdownNavigationComponentClick,
  assertDropdownNavigationComponentView,
  assertPageView,
  assertResonancePageView,
  assertScrollableNavigationComponentClick,
  assertScrollableNavigationComponentView,
} from '../../specialFeatures/atiAnalytics/assertions';
import { getATIUrls } from '../../specialFeatures/atiAnalytics/helpers';
import {
  appEnvFromProcess,
  baseURL,
  shouldRunForEnv,
} from '../../utilities/env';
import assert200HtmlResponse from '../../utilities/response';
import {
  isSmokeRun,
  photoGalleryAtiTestSuites,
  photoGallerySuites,
} from './suites';

const getServiceConfig = (service: string) =>
  appConfig[service as keyof typeof appConfig]?.default;

const handleCookieBanner = async (page: Page, service: string) => {
  const label =
    getServiceConfig(service)?.translations?.consentBanner?.cookie?.canonical
      ?.accept;
  if (label) {
    await page.addLocatorHandler(
      page.getByRole('button', { name: label, exact: true }),
      async button => {
        await button.click();
      },
    );
  }
};

const gotoGalleryPage = async (page: Page, path: string) => {
  const pageUrl = new URL(path, baseURL).href;
  await page.route(
    url => url.href === pageUrl,
    route =>
      route.continue({
        headers: { ...route.request().headers(), 'page-type': 'article' },
      }),
    { times: 1 },
  );
  const response = await page.goto(pageUrl, { waitUntil: 'domcontentloaded' });
  expect(response?.ok()).toBeTruthy();
  await expect(page.locator('main')).toBeVisible();
  const continueReading = page.locator('#continue-reading-button');
  if (await continueReading.isVisible()) await continueReading.click();
};

const checkA11y = async (page: Page) => {
  await expect(page.locator('main')).toBeVisible();
  await expect(page.locator('h1')).toBeVisible();
  await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
  const violations = await page.evaluate(async () => {
    const { axe } = window as Window & { axe?: typeof axeCore };
    if (!axe) throw new Error('Accessibility engine failed to load');
    axe.configure({
      rules: [
        {
          id: 'frame-title-unique',
          selector: '*:not([src*="/ws/av-embeds/"])',
        },
        { id: 'frame-title', enabled: false },
        { id: 'aria-hidden-focus', enabled: false },
        { id: 'color-contrast', enabled: false },
      ],
    });
    const result = await axe.run(
      {
        exclude: [
          '.bbc-news-vj-embed-wrapper, [id^="include-"]',
          '[class*=dotcom], [id*=dotcom], amp-ad',
          '[id^="toucan-"]',
          '[id^="hearken-"]',
        ],
      },
      {
        runOnly: {
          type: 'tag',
          values: ['wcag21a', 'wcag21aa', 'wcag2a', 'wcag2aa', 'best-practice'],
        },
      },
    );
    return result.violations;
  });
  expect(violations).toEqual([]);
};

const topicTagsTest = async (page: Page) => {
  const tags = page.locator('aside[aria-labelledby*="related-topics"] a');
  if (!(await tags.count())) return;
  const title = await tags.first().innerText();
  await tags.first().click();
  await expect(page.locator('h1')).toContainText(title);
};

const shouldTestTwoTierNav = (service: string) => {
  if (appEnvFromProcess === 'local') return false;
  if (appEnvFromProcess === 'test')
    return ['arabic', 'tamil'].includes(service);
  return SERVICES_WITH_NEW_NAV.filter(
    name => !['magyarul', 'romania'].includes(name),
  ).includes(service as Services);
};

const assertTwoTierNavigation = async (page: Page) => {
  await expect(page.locator('[data-e2e="scrollable-nav"]')).toBeVisible();
  await expect(
    page.locator('[data-e2e="scrollable-nav-secondary"] ul'),
  ).toBeVisible();
  const links = page.locator(
    '[data-e2e="scrollable-nav"] a, [data-e2e="scrollable-nav-secondary"] ul a',
  );
  await Promise.all(
    (await links.all()).map(link => expect(link).toHaveAttribute('href', /\S/)),
  );
};

photoGallerySuites.forEach(suite => {
  test.describe(`${baseURL}${suite.path}`, () => {
    test.beforeEach(async ({ page }) => {
      test.skip(
        !shouldRunForEnv(suite.runForEnv),
        `Skipped for APP_ENV=${appEnvFromProcess}`,
      );
      await handleCookieBanner(page, suite.service);
    });

    test('should return a 200 status code', async ({ request }) => {
      await assert200HtmlResponse({
        request,
        path: suite.path,
        baseURL,
      });
    });

    test('should have no detectable a11y violations on page load', async ({
      page,
    }) => {
      test.slow();
      await gotoGalleryPage(page, suite.path);
      await checkA11y(page);
    });

    test('should render topic tags if they are in the json, and they should navigate to correct topic page', async ({
      page,
    }) => {
      test.skip(
        appEnvFromProcess === 'local' ||
          ['sport', 'newsround', 'news'].includes(suite.service),
      );
      await gotoGalleryPage(page, suite.path);
      await topicTagsTest(page);
    });

    test.describe('Image Tests', () => {
      test.describe.configure({ retries: 3 });
      test('should have webp images on pages', async ({ page }) => {
        await gotoGalleryPage(page, suite.path);
        const images = page.locator(
          'main figure amp-img[src*="ichef."], main figure img[src*="ichef."]',
        );

        if (suite.format === 'lite') {
          await expect(images).toHaveCount(0);
          return;
        }
        await expect(images.first()).toBeVisible();
        await Promise.all(
          (await images.all()).map(async image => {
            if (await image.isVisible())
              await expect(image).toHaveAttribute('src', /\.webp$/);
          }),
        );
      });
    });

    if (suite.format === 'canonical') {
      test('should have a noscript img tag with the ati url', async ({
        page,
      }) => {
        test.skip(!isSmokeRun);
        await gotoGalleryPage(page, suite.path);
        const noScriptText = await page
          .locator('noscript[id="analytics-noscript"]')
          .textContent();
        expect(noScriptText).toContain(
          `<img height="1px" width="1px" alt="" style="position:absolute" src="${getATIUrls(appEnvFromProcess).atiUrl}`,
        );
      });

      test('should show two tier navigation on desktop', async ({ page }) => {
        test.skip(!shouldTestTwoTierNav(suite.service));
        await page.setViewportSize({ width: 1008, height: 900 });
        await gotoGalleryPage(page, suite.path);
        await assertTwoTierNavigation(page);
      });

      test('dropdown menu should open and close when the menu button is clicked', async ({
        page,
      }) => {
        test.skip(!shouldTestTwoTierNav(suite.service));
        await page.setViewportSize({ width: 320, height: 480 });
        await gotoGalleryPage(page, suite.path);
        const dropdown = page.locator('nav [data-e2e="dropdown-nav"] ul');
        const button = page.locator('nav button').first();
        await expect(
          page.locator('nav [data-e2e="scrollable-nav"]'),
        ).toBeVisible();
        await expect(dropdown).toBeHidden();
        await button.click();
        await expect(dropdown).toBeVisible();
        await button.click();
        await expect(dropdown).toBeHidden();
      });
    }

    if (suite.format !== 'lite') {
      test('should show two tier navigation on mobile', async ({ page }) => {
        test.skip(!shouldTestTwoTierNav(suite.service));
        await page.setViewportSize({ width: 320, height: 480 });
        await gotoGalleryPage(page, suite.path);
        await assertTwoTierNavigation(page);
        if (suite.format === 'amp') {
          await page.waitForLoadState('load');
          await expect(page.locator('amp-state#menuState')).toHaveClass(
            /i-amphtml-built/,
          );
          const dropdown = page.locator('nav [data-e2e="dropdown-nav"] ul');
          await expect(dropdown).toBeHidden();
          await page.locator('nav button').first().click();
          await expect(dropdown).toBeVisible();
          await expect(
            page.locator('nav [data-e2e="scrollable-nav-secondary"]'),
          ).toBeHidden();
        }
      });
    } else {
      test('Clicking the link to the main site should navigate to canonical site', async ({
        page,
      }) => {
        await gotoGalleryPage(page, suite.path);
        const link = page.locator('[data-e2e="to-main-site"] a');
        await expect(link).toHaveAttribute('href', /\S/);
        const destination = new URL(
          (await link.getAttribute('href')) as string,
          page.url(),
        ).href;
        await link.click();
        await expect(page).toHaveURL(destination);
        expect(page.url()).not.toContain('.lite');
      });

      if (
        getServiceConfig(suite.service)?.translations?.liteSite
          ?.informationPageLink
      ) {
        test('Clicking the link to the Information page should navigate to lite site', async ({
          page,
        }) => {
          await gotoGalleryPage(page, suite.path);
          const link = page.locator('[data-e2e="information-page"] a');
          await expect(link).toHaveAttribute('href', /\S/);
          const destination = new URL(
            (await link.getAttribute('href')) as string,
            page.url(),
          ).href;
          expect(destination).toContain('.lite');
          await link.click();
          await expect(page).toHaveURL(destination);
        });
      }
    }
  });
});

const atiAnalyticsTests = [
  { name: 'should send a page view event', assertion: assertPageView },
  {
    name: 'should send a view event for the Dropdown Navigation component',
    assertion: assertDropdownNavigationComponentView,
  },
  {
    name: 'should send a click event for the Dropdown Navigation component',
    assertion: assertDropdownNavigationComponentClick,
  },
  {
    name: 'should send a view event for the Scrollable Navigation component',
    assertion: assertScrollableNavigationComponentView,
  },
  {
    name: 'should send a click event for the Scrollable Navigation component',
    assertion: assertScrollableNavigationComponentClick,
  },
];

photoGalleryAtiTestSuites
  .filter(
    ({ service }) =>
      !process.env.ONLY_SERVICE || process.env.ONLY_SERVICE === service,
  )
  .forEach(suite => {
    test.describe(`${baseURL}${suite.path} ATI Analytics`, () => {
      test.beforeEach(async ({ page }) => {
        test.skip(
          appEnvFromProcess !== 'live',
          'Analytics fixtures run on live only',
        );
        await handleCookieBanner(page, suite.service);
      });

      const tests =
        suite.service === 'korean'
          ? [
              {
                name: 'should send a Resonance page view event',
                assertion: assertResonancePageView,
              },
            ]
          : atiAnalyticsTests;

      tests.forEach(({ name, assertion }) => {
        test(name, async ({ page }) => {
          await assertion({
            page,
            ...suite,
            baseURL,
            appEnv: appEnvFromProcess,
            applicationType: 'responsive',
            contentType: 'article-photo-gallery',
          });
        });
      });
    });
  });
