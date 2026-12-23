import { execFileSync } from 'node:child_process';
import getDateConfig from './dateConfig';
import getRemoteDataScript from './getRemoteDataScript';

const testWorker = process.env.RUN_AMP_WORKER_TEST ? it : it.skip;

testWorker(
  'executes the AMP data function in a browser worker',
  () => {
    const script = getRemoteDataScript({
      endpoint:
        'https://web-cdn.api.bbci.co.uk/fd/simorgh-bff?onwardJourney=topStoriesAndFeatures&service=pidgin',
      dateConfig: getDateConfig({ locale: 'en-gb', timezone: 'UTC' }),
      imageBaseUrl: 'https://ichef.bbci.co.uk',
    });
    const runner = `
    const { chromium } = require('playwright');
    const script = require('fs').readFileSync(0, 'utf8');
    (async () => {
      const browser = await chromium.launch({ headless: true });
      try {
        const page = await browser.newPage();
        const result = await page.evaluate(async workerScript => {
          const setup = "self.exportFunction = (name, fn) => { self.onmessage = async () => { try { self.postMessage(await fn()); } catch (error) { self.postMessage({ error: String(error) }); } }; };";
          const url = URL.createObjectURL(new Blob([setup, workerScript], { type: 'text/javascript' }));
          const worker = new Worker(url);
          try {
            return await new Promise((resolve, reject) => {
              worker.onmessage = event => resolve(event.data);
              worker.onerror = event => reject(new Error(event.message));
              worker.postMessage(null);
            });
          } finally { worker.terminate(); URL.revokeObjectURL(url); }
        }, script);
        console.log(JSON.stringify(result));
      } finally { await browser.close(); }
    })().catch(error => { console.error(error); process.exitCode = 1; });
  `;
    const output = execFileSync(process.execPath, ['-e', runner], {
      input: script,
      encoding: 'utf8',
      timeout: 30000,
    });
    expect(JSON.parse(output)).toEqual({
      items: [
        expect.objectContaining({ hasTopStories: true, hasFeatures: true }),
      ],
    });
  },
  35000,
);
