import { cpSync, existsSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import measureInBrowser from './browser.ts';
import {
  getUrl,
  MIN_TOTAL_WARM_UP_REQUESTS,
  PAGES,
  RECHECK_SESSIONS,
  RECHECK_TIMING_CHANGE,
  REQUESTS_PER_ROUND,
  ROUNDS_PER_SESSION,
  SESSIONS,
  VERSIONS,
  WARM_UP_REQUESTS,
} from './config.ts';
import {
  createBrowserReport,
  createFailureReport,
  createServerReport,
  joinReports,
} from './report.ts';
import { startAppServer, startBffStub } from './servers.ts';
import type { AppServer } from './servers.ts';
import { getBuildSizes, getPageSizes } from './sizes.ts';
import { compareAverages, compareRounds, median } from './stats.ts';
import type { PageResult, PerVersion, Round, Version } from './types.ts';

const URLS = PAGES.flatMap(({ path, platforms }) =>
  platforms.map(platform => getUrl(path, platform)),
);

const { values: options } = parseArgs({
  options: {
    base: { type: 'string' },
    head: { type: 'string', default: '.' },
    only: { type: 'string' },
    output: { type: 'string' },
    json: { type: 'string' },
  },
});

const PARTS = ['server', 'browser'] as const;
const parts = PARTS.filter(part => !options.only || options.only === part);

if (!options.base || !parts.length) {
  throw new Error(
    'Usage: yarn benchmark --base <checkout> [--head <checkout>] [--only server|browser] [--output <file>] [--json <file>]',
  );
}

const checkouts = {
  base: resolve(options.base),
  head: resolve(options.head),
};
const appDirs = {
  base: join(checkouts.base, 'ws-nextjs-app'),
  head: join(checkouts.head, 'ws-nextjs-app'),
};

const useHeadFixtures = (appDir: string) => {
  const standaloneDir = join(appDir, 'build/standalone');

  if (!existsSync(standaloneDir)) {
    throw new Error(`No build found in ${appDir}. Run \`yarn build\` there.`);
  }
  const fixturesDir = join(standaloneDir, 'data');
  // Copying alone would keep any fixtures that the PR deletes
  rmSync(fixturesDir, { recursive: true, force: true });
  cpSync(join(checkouts.head, 'data'), fixturesDir, { recursive: true });
};

const measureBatch = async (server: AppServer, url: string) => {
  const latencies: number[] = [];
  const cpuBefore = await server.getCpuMs();

  for (let request = 0; request < REQUESTS_PER_ROUND; request += 1) {
    const { latency } = await server.getPage(url);
    latencies.push(latency);
  }

  const cpuAfter = await server.getCpuMs();

  return {
    cpu: (cpuAfter - cpuBefore) / REQUESTS_PER_ROUND,
    latency: median(latencies),
  };
};

const measureRound = async (
  servers: PerVersion<AppServer>,
  url: string,
  session: number,
  isHeadFirst: boolean,
): Promise<Round> => {
  const measure = (version: Version) => measureBatch(servers[version], url);

  // Alternating which version goes first stops either benefiting from the order
  const first = await measure(isHeadFirst ? 'head' : 'base');
  const second = await measure(isHeadFirst ? 'base' : 'head');
  const [base, head] = isHeadFirst ? [second, first] : [first, second];

  return {
    session,
    cpu: { base: base.cpu, head: head.cpu },
    latency: { base: base.latency, head: head.latency },
  };
};

const measureSizes = async (servers: PerVersion<AppServer>, url: string) => {
  const measure = async (version: Version) => {
    const { html } = await servers[version].getPage(url);
    return getPageSizes(html, join(appDirs[version], 'build/static'));
  };

  return { base: await measure('base'), head: await measure('head') };
};

const runSession = async (
  session: number,
  bffUrl: string,
  results: Map<string, PageResult>,
  urls = URLS,
) => {
  const running: AppServer[] = [];
  const start = async (version: Version) => {
    const server = await startAppServer({
      version,
      appDir: appDirs[version],
      bffUrl,
    });
    running.push(server);
    return server;
  };

  try {
    const servers = { base: await start('base'), head: await start('head') };

    const warmUpRequests = Math.max(
      WARM_UP_REQUESTS,
      Math.ceil(MIN_TOTAL_WARM_UP_REQUESTS / urls.length),
    );

    for (let request = 0; request < warmUpRequests; request += 1) {
      for (const url of urls) {
        for (const version of VERSIONS) await servers[version].getPage(url);
      }
    }

    for (const url of URLS) {
      if (!results.has(url)) {
        const sizes = await measureSizes(servers, url);
        results.set(url, { url, rounds: [], sizes });
      }
    }

    const pages = [...results.values()].filter(({ url }) => urls.includes(url));

    for (let round = 0; round < ROUNDS_PER_SESSION; round += 1) {
      for (const { url, rounds } of pages) {
        const isHeadFirst = (session + round) % 2 === 1;
        rounds.push(await measureRound(servers, url, session, isHeadFirst));
      }
    }
  } finally {
    await Promise.all(running.map(server => server.stop()));
  }
};

const isUnclear = ({ rounds }: PageResult) => {
  const { verdict, high } = compareRounds(rounds, 'latency');

  return (
    ['inconclusive', 'slightly-slower'].includes(verdict) ||
    (verdict === 'no-regression' && high > RECHECK_TIMING_CHANGE)
  );
};

const runServerChecks = async (bffUrl: string) => {
  const results = new Map<string, PageResult>();

  for (let session = 0; session < SESSIONS; session += 1) {
    console.log(`Running session ${session + 1} of ${SESSIONS}`);
    await runSession(session, bffUrl, results);
  }

  const pages = [...results.values()];
  const unclearUrls = pages.filter(isUnclear).map(({ url }) => url);
  // Rechecks wouldn't change the outcome if the pages are clearly slower overall
  const isSlower = compareAverages(pages).verdict === 'regression';

  if (unclearUrls.length && !isSlower) {
    console.log(`Rechecking ${unclearUrls.join(', ')}`);

    for (let session = 0; session < RECHECK_SESSIONS; session += 1) {
      await runSession(SESSIONS + session, bffUrl, results, unclearUrls);
    }
  }

  return createServerReport(pages, {
    base: getBuildSizes(appDirs.base),
    head: getBuildSizes(appDirs.head),
  });
};

const runBrowserChecks = async (bffUrl: string) => {
  console.log('Running browser checks');
  return createBrowserReport(await measureInBrowser(appDirs, bffUrl));
};

const CHECKS = { server: runServerChecks, browser: runBrowserChecks };

VERSIONS.forEach(version => useHeadFixtures(appDirs[version]));

const bffStub = await startBffStub();
const reports: string[] = [];

try {
  // One at a time, so that they don't compete for CPU
  for (const part of parts) {
    try {
      reports.push(await CHECKS[part](bffStub.url));
    } catch (error) {
      console.error(error);
      process.exitCode = 1;
      reports.push(createFailureReport(part, error));
    }
  }
} finally {
  bffStub.stop();
}

const report = joinReports(reports);
const markdown = `# Benchmark results\n\n${report.sections}\n\n${report.key}\n`;

if (options.output) writeFileSync(options.output, markdown);
if (options.json) writeFileSync(options.json, JSON.stringify(report));
console.log(markdown);
