import { chromium } from '@playwright/test';
import type { Browser, BrowserContext, Page } from '@playwright/test';
import { readFileSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { BROWSER_ROUNDS, CPU_SLOWDOWN, PAGES } from './config.ts';
import { startAppServer } from './servers.ts';
import type { AppServer } from './servers.ts';
import type {
  BrowserLoad,
  BrowserMetrics,
  BrowserResult,
  PerVersion,
  Version,
} from './types.ts';

// Set in envConfig/local.env, so it's part of every local build
const STATIC_ASSETS_ORIGIN = 'http://localhost:7081';
const IMAGE_ORIGIN = 'https://ichef.bbci.co.uk';
const IMAGE_ATTEMPTS = 3;
const IMAGE_TIMEOUT_MS = 5000;
const SETTLE_MS = 1000;

const CONTENT_TYPES: Record<string, string> = {
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
};

type ImageResponse = {
  status: number;
  contentType: string;
  body: Buffer;
};

type PageMetrics = Pick<BrowserMetrics, 'layoutShift' | 'blockingTime'>;

declare global {
  interface Window {
    benchmarkMetrics: PageMetrics;
  }
}

// Shared by both versions, so that they always get the same image for a URL
const images = new Map<string, Promise<ImageResponse>>();

const fetchImage = async (url: string): Promise<ImageResponse> => {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(IMAGE_TIMEOUT_MS),
  });
  if (response.status >= 500) {
    throw new Error(`${url} returned ${response.status}`);
  }

  return {
    status: response.status,
    contentType: response.headers.get('content-type') ?? '',
    body: Buffer.from(await response.arrayBuffer()),
  };
};

const fetchImageWithRetries = async (
  url: string,
  attempt = 1,
): Promise<ImageResponse> => {
  try {
    return await fetchImage(url);
  } catch (error) {
    if (attempt === IMAGE_ATTEMPTS) {
      throw new Error(`Could not fetch ${url}`, { cause: error });
    }
    console.warn(`Retrying ${url} after: ${error}`);
    await sleep(attempt * 1000);
    return fetchImageWithRetries(url, attempt + 1);
  }
};

const getImage = (url: string) => {
  const image = images.get(url) ?? fetchImageWithRetries(url);
  images.set(url, image);
  return image;
};

const getStaticAssetPath = (appDir: string, pathname: string) => {
  const path = decodeURIComponent(pathname);

  return path.startsWith('/_next/static/')
    ? join(appDir, 'build', path.replace('/_next/', ''))
    : join(appDir, 'public', path);
};

const handleRequests = async (
  context: BrowserContext,
  appDir: string,
  appOrigin: string,
) => {
  const totals = { requests: 0, images: 0 };
  const imageErrors: unknown[] = [];

  await context.route('**/*', async route => {
    const url = new URL(route.request().url());
    totals.requests += 1;

    if (url.origin === appOrigin) return route.continue();

    if (url.origin === STATIC_ASSETS_ORIGIN) {
      const path = getStaticAssetPath(appDir, url.pathname);
      if (!statSync(path, { throwIfNoEntry: false })?.isFile())
        return route.fulfill({ status: 404 });

      return route.fulfill({
        body: readFileSync(path),
        contentType: CONTENT_TYPES[extname(path)],
      });
    }

    if (url.origin === IMAGE_ORIGIN) {
      try {
        const image = await getImage(url.href);
        if (image.status === 200) totals.images += image.body.length;
        return await route.fulfill(image);
      } catch (error) {
        // Rethrown once the page has loaded, as Playwright can't pass it on
        imageErrors.push(error);
      }
    }

    return route.abort();
  });

  return { totals, imageErrors };
};

const collectErrors = (page: Page, appOrigin: string) => {
  const errors = new Set<string>();

  page.on('pageerror', ({ message }) => {
    // The port is different for each version, so would look like a new error
    errors.add(message.replaceAll(appOrigin, ''));
  });
  page.on('response', response => {
    const { origin, pathname } = new URL(response.url());
    const isFirstParty = [appOrigin, STATIC_ASSETS_ORIGIN].includes(origin);

    if (isFirstParty && response.status() >= 400) {
      errors.add(`${pathname} returned ${response.status()}`);
    }
  });

  return errors;
};

const collectMetrics = () => {
  const metrics = { layoutShift: 0, blockingTime: 0 };
  window.benchmarkMetrics = metrics;

  new PerformanceObserver(list => {
    (
      list.getEntries() as (PerformanceEntry & {
        value: number;
        hadRecentInput: boolean;
      })[]
    ).forEach(({ value, hadRecentInput }) => {
      if (!hadRecentInput) metrics.layoutShift += value;
    });
  }).observe({ type: 'layout-shift', buffered: true });

  new PerformanceObserver(list => {
    list.getEntries().forEach(({ duration }) => {
      metrics.blockingTime += Math.max(0, duration - 50);
    });
  }).observe({ type: 'longtask', buffered: true });
};

const loadPage = async (
  browser: Browser,
  appDir: string,
  server: AppServer,
  path: string,
): Promise<BrowserLoad> => {
  const context = await browser.newContext({
    viewport: { width: 412, height: 823 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    serviceWorkers: 'block',
  });

  try {
    const { totals, imageErrors } = await handleRequests(
      context,
      appDir,
      server.origin,
    );
    const page = await context.newPage();
    const errors = collectErrors(page, server.origin);
    await page.addInitScript(collectMetrics);

    const devTools = await context.newCDPSession(page);
    await devTools.send('Performance.enable');
    await devTools.send('Emulation.setCPUThrottlingRate', {
      rate: CPU_SLOWDOWN,
    });

    const response = await page.goto(`${server.origin}${path}`, {
      waitUntil: 'networkidle',
    });
    if (!response?.ok()) {
      throw server.createError(`${path} returned ${response?.status()}`);
    }

    const getPageMetrics = () => page.evaluate(() => window.benchmarkMetrics);
    const { blockingTime } = await getPageMetrics();
    const { metrics } = await devTools.send('Performance.getMetrics');
    const taskDuration = metrics.find(({ name }) => name === 'TaskDuration');
    if (!taskDuration) throw new Error('Chrome did not report TaskDuration');

    // On slower machines the network can go idle before the last requests start
    await devTools.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    await sleep(SETTLE_MS);
    if (imageErrors.length) throw imageErrors[0];
    if (page.url() !== `${server.origin}${path}`) {
      errors.add(`Redirected to ${page.url().replace(server.origin, '')}`);
    }
    const { layoutShift } = await getPageMetrics();

    return {
      ...totals,
      errors: [...errors],
      layoutShift,
      blockingTime,
      mainThreadTime: taskDuration.value * 1000,
    };
  } finally {
    await context.close();
  }
};

export default async (
  appDirs: PerVersion<string>,
  bffUrl: string,
): Promise<BrowserResult[]> => {
  const running: AppServer[] = [];
  const start = async (version: Version) => {
    const server = await startAppServer({ appDir: appDirs[version], bffUrl });
    running.push(server);
    return server;
  };
  // Uses the installed Chrome, which GitHub's runners already include
  const browser = await chromium.launch({ channel: 'chrome' });

  try {
    const servers = { base: await start('base'), head: await start('head') };
    const load = (version: Version, path: string) =>
      loadPage(browser, appDirs[version], servers[version], path);

    const results: BrowserResult[] = [];
    for (const { name, path } of PAGES) {
      // Fills the image cache, so that neither version waits for the network
      await load('base', path);
      await load('head', path);
      results.push({ name, path, rounds: [] });
    }

    for (let round = 0; round < BROWSER_ROUNDS; round += 1) {
      for (const { path, rounds } of results) {
        const isHeadFirst = round % 2 === 1;
        const first = await load(isHeadFirst ? 'head' : 'base', path);
        const second = await load(isHeadFirst ? 'base' : 'head', path);
        rounds.push(
          isHeadFirst
            ? { base: second, head: first }
            : { base: first, head: second },
        );
      }
    }

    return results;
  } finally {
    await browser.close();
    await Promise.all(running.map(server => server.stop()));
  }
};
