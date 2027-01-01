import { spawn } from 'node:child_process';
import type { ChildProcess } from 'node:child_process';
import { once } from 'node:events';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';
import type { Version } from './types.ts';

const START_TIMEOUT_MS = 30_000;
const PAGE_TIMEOUT_MS = 10_000;
const MAX_LOG_LENGTH = 5000;

export type AppServer = {
  origin: string;
  createError: (message: string) => Error;
  getCpuMs: () => Promise<number>;
  getPage: (page: string) => Promise<{ html: string; latency: number }>;
  stop: () => Promise<void>;
};

// Every page requests its navigation config from the BFF, even locally. An empty
// config makes the app use its built-in navigation, without a network request.
export const startBffStub = async () => {
  const server = createServer((req, res) => {
    const { searchParams } = new URL(req.url ?? '/', 'http://localhost');
    const isConfigRequest = searchParams.has('config');

    if (!isConfigRequest) console.error(`Unexpected BFF request: ${req.url}`);

    res.writeHead(isConfigRequest ? 200 : 500, {
      'content-type': 'application/json',
    });
    res.end(JSON.stringify({ data: {} }));
  });

  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const { port } = server.address() as AddressInfo;

  return {
    url: `http://127.0.0.1:${port}/module/simorgh-bff`,
    stop: () => {
      server.closeAllConnections();
      server.close();
    },
  };
};

// A fixed port could already be in use by an old server, which would then be
// benchmarked instead
const getFreePort = async () => {
  const server = createServer().listen(0, '127.0.0.1');
  await once(server, 'listening');
  const { port } = server.address() as AddressInfo;
  server.close();
  await once(server, 'close');
  return port;
};

const waitUntilReady = async (origin: string, child: ChildProcess) => {
  const signal = AbortSignal.timeout(START_TIMEOUT_MS);

  while (!signal.aborted) {
    if (child.exitCode !== null) {
      throw new Error(`Server at ${origin} exited with ${child.exitCode}`);
    }

    const isReady = await fetch(`${origin}/api/status`, { signal }).then(
      ({ ok }) => ok,
      () => false,
    );
    if (isReady) return;
    await sleep(100);
  }

  throw new Error(`Server at ${origin} did not start in time`);
};

export const startAppServer = async ({
  version,
  appDir,
  bffUrl,
}: {
  version: Version;
  appDir: string;
  bffUrl: string;
}): Promise<AppServer> => {
  const port = await getFreePort();
  const origin = `http://127.0.0.1:${port}`;
  const preloads = ['reportCpuUsage.ts', 'stubRequests.ts'].flatMap(file => [
    '--import',
    pathToFileURL(join(import.meta.dirname, file)).href,
  ]);

  const child = spawn(
    process.execPath,
    [...preloads, join(appDir, 'build/standalone/ws-nextjs-app/server.js')],
    {
      // Only these variables are passed on, so that a developer's own shell
      // settings (e.g. BFF_PATH) can't affect the results
      env: {
        PATH: process.env.PATH,
        NODE_ENV: 'production',
        HOSTNAME: '127.0.0.1',
        PORT: String(port),
        BFF_PATH: bffUrl,
        LOG_LEVEL: 'error',
        NEXT_TELEMETRY_DISABLED: '1',
      },
      stdio: ['ignore', 'pipe', 'inherit', 'ipc'],
    },
  );

  let recentLogs = '';
  child.stdout?.setEncoding('utf8').on('data', (logs: string) => {
    recentLogs = (recentLogs + logs).slice(-MAX_LOG_LENGTH);
  });
  const source = version === 'base' ? 'base branch' : 'PR';
  const createError = (message: string, cause?: unknown) =>
    new Error(
      `${message} in the ${source}\nRecent logs from ${appDir}:\n${recentLogs}`,
      {
        cause,
      },
    );

  const stop = async () => {
    if (child.exitCode !== null || child.signalCode !== null) return;
    child.kill('SIGKILL');
    await once(child, 'exit');
  };

  try {
    await waitUntilReady(origin, child);
  } catch (error) {
    await stop();
    throw createError('The app did not start', error);
  }

  const fetchPage = async (page: string) => {
    try {
      const response = await fetch(`${origin}${page}`, {
        headers: { 'accept-encoding': 'identity' },
        signal: AbortSignal.timeout(PAGE_TIMEOUT_MS),
      });
      return { response, html: await response.text() };
    } catch (error) {
      throw createError(`${page} failed to load`, error);
    }
  };

  return {
    origin,
    createError,
    stop,
    getCpuMs: async () => {
      const response = once(child, 'message', {
        signal: AbortSignal.timeout(5000),
      });
      child.send('cpu-usage');
      const [cpuMs] = await response;
      return cpuMs;
    },
    getPage: async page => {
      const start = performance.now();
      const { response, html } = await fetchPage(page);
      const latency = performance.now() - start;

      if (!response.ok) {
        throw createError(`${page} returned ${response.status}`);
      }
      if (response.redirected) {
        throw createError(
          `${page} redirected to ${new URL(response.url).pathname}`,
        );
      }
      return { html, latency };
    },
  };
};
