import { defineConfig, type ReporterDescription } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import path from 'node:path';

// Playwright reloads this config in each worker, so generate timezone files only once per run.
if (!process.env.SIMORGH_PLAYWRIGHT_TIMEZONES_PREPARED) {
  execFileSync(process.execPath, [
    path.join(__dirname, 'scripts/generateMomentTimezoneData.js'),
  ]);
  process.env.SIMORGH_PLAYWRIGHT_TIMEZONES_PREPARED = 'true';
}

const appEnv = process.env.APP_ENV || 'local';
const playwrightChannel = process.env.PLAYWRIGHT_CHANNEL;

const baseUrlByEnv: Record<string, string> = {
  local: 'http://localhost:7081',
  test: 'https://www.test.bbc.com',
  live: 'https://www.bbc.com',
};

const baseURL =
  process.env.PLAYWRIGHT_BASE_URL || baseUrlByEnv[appEnv] || baseUrlByEnv.local;

const reporter: ReporterDescription[] = process.env.CI
  ? [
      ['list'],
      ['html', { open: 'never' }],
      ['junit', { outputFile: 'playwright/results/nextjs-playwright.xml' }],
    ]
  : [['list']];

export default defineConfig({
  testDir: './playwright',
  tsconfig: '../tsconfig.json',
  timeout: 15_000,
  retries: appEnv === 'live' ? 2 : 1,
  use: {
    baseURL,
    trace: 'retain-on-failure',
    ...(playwrightChannel ? { channel: playwrightChannel } : {}),
  },
  reporter,
});
