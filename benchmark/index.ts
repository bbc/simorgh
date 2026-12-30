import { cpSync, existsSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import {
  PAGES,
  PORTS,
  REQUESTS_PER_ROUND,
  ROUNDS_PER_SESSION,
  SESSIONS,
  WARM_UP_REQUESTS,
} from './config.ts';
import createReport from './report.ts';
import { startAppServer, startBffStub } from './servers.ts';
import type { AppServer } from './servers.ts';
import { getPageSizes } from './sizes.ts';
import { median } from './stats.ts';
import type { PageResult, PerVersion, Round, Version } from './types.ts';

const VERSIONS: Version[] = ['base', 'head'];

const { values: options } = parseArgs({
  options: {
    base: { type: 'string' },
    head: { type: 'string', default: '.' },
    output: { type: 'string' },
  },
});

if (!options.base) {
  throw new Error(
    'Usage: yarn benchmark --base <checkout> [--head <checkout>] [--output <file>]',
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
  cpSync(join(checkouts.head, 'data'), join(standaloneDir, 'data'), {
    recursive: true,
  });
};

const measureBatch = async (server: AppServer, page: string) => {
  const latencies: number[] = [];
  const cpuBefore = await server.getCpuMs();

  for (let request = 0; request < REQUESTS_PER_ROUND; request += 1) {
    const { latency } = await server.getPage(page);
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
  page: string,
  session: number,
  isHeadFirst: boolean,
): Promise<Round> => {
  const measure = (version: Version) => measureBatch(servers[version], page);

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

const measureSizes = async (servers: PerVersion<AppServer>, page: string) => {
  const measure = async (version: Version) => {
    const { html } = await servers[version].getPage(page);
    return getPageSizes(html, join(appDirs[version], 'build/static'));
  };

  return { base: await measure('base'), head: await measure('head') };
};

const runSession = async (
  session: number,
  bffUrl: string,
  results: Map<string, PageResult>,
) => {
  const running: AppServer[] = [];
  const start = async (version: Version) => {
    const server = await startAppServer({
      appDir: appDirs[version],
      port: PORTS[version],
      bffUrl,
    });
    running.push(server);
    return server;
  };

  try {
    const servers = { base: await start('base'), head: await start('head') };

    for (let request = 0; request < WARM_UP_REQUESTS; request += 1) {
      for (const page of PAGES) {
        for (const version of VERSIONS) await servers[version].getPage(page);
      }
    }

    for (const page of PAGES) {
      if (!results.has(page)) {
        const sizes = await measureSizes(servers, page);
        results.set(page, { page, rounds: [], sizes });
      }
    }

    for (let round = 0; round < ROUNDS_PER_SESSION; round += 1) {
      for (const [page, { rounds }] of results) {
        const isHeadFirst = (session + round) % 2 === 1;
        rounds.push(await measureRound(servers, page, session, isHeadFirst));
      }
    }
  } finally {
    await Promise.all(running.map(server => server.stop()));
  }
};

VERSIONS.forEach(version => useHeadFixtures(appDirs[version]));

const results = new Map<string, PageResult>();
const bffStub = await startBffStub();

try {
  for (let session = 0; session < SESSIONS; session += 1) {
    console.log(`Running session ${session + 1} of ${SESSIONS}`);
    await runSession(session, bffStub.url, results);
  }
} finally {
  bffStub.stop();
}

const report = createReport([...results.values()]);

if (options.output) writeFileSync(options.output, report);
console.log(report);
