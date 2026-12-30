import { spawn } from 'node:child_process';
import type { ChildProcess } from 'node:child_process';
import { once } from 'node:events';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';

const START_TIMEOUT_MS = 30_000;

export type AppServer = {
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

const waitUntilReady = async (origin: string, child: ChildProcess) => {
  const deadline = Date.now() + START_TIMEOUT_MS;

  while (Date.now() < deadline) {
    if (child.exitCode !== null) {
      throw new Error(`Server at ${origin} exited with ${child.exitCode}`);
    }

    const isReady = await fetch(`${origin}/api/status`).then(
      ({ ok }) => ok,
      () => false,
    );
    if (isReady) return;
    await sleep(100);
  }

  throw new Error(`Server at ${origin} did not start in time`);
};

export const startAppServer = async ({
  appDir,
  port,
  bffUrl,
}: {
  appDir: string;
  port: number;
  bffUrl: string;
}): Promise<AppServer> => {
  const origin = `http://127.0.0.1:${port}`;
  const preload = pathToFileURL(join(import.meta.dirname, 'reportCpuUsage.ts'));

  const child = spawn(
    process.execPath,
    [
      '--import',
      preload.href,
      join(appDir, 'build/standalone/ws-nextjs-app/server.js'),
    ],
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
      stdio: ['ignore', 'ignore', 'inherit', 'ipc'],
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
    throw error;
  }

  return {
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
      const response = await fetch(`${origin}${page}`, {
        headers: { 'accept-encoding': 'identity' },
      });
      const html = await response.text();
      const latency = performance.now() - start;

      if (!response.ok) {
        throw new Error(`${origin}${page} returned ${response.status}`);
      }
      return { html, latency };
    },
  };
};
