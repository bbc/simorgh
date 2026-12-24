import { execFileSync } from 'node:child_process';
import { renderToStaticMarkup } from 'react-dom/server';
import { Helmet } from 'react-helmet';
import { AMP_NO_SCRIPT, AMP_SCRIPT } from '#app/lib/amp/boilerplate';
import { RequestContext } from '#app/contexts/RequestContext';
import { ServiceContext } from '#app/contexts/ServiceContext';
import { service } from '#app/lib/config/services/pidgin';
import AmpSecondaryColumn from '.';

const testValidation = process.env.RUN_AMP_WORKER_TEST ? it : it.skip;

testValidation(
  'validates server-rendered AMP journey markup',
  () => {
    Helmet.canUseDOM = false;
    try {
      const body = renderToStaticMarkup(
        <RequestContext.Provider
          value={{ service: 'pidgin', isAmp: true, variant: null } as never}
        >
          <ServiceContext.Provider value={service.default}>
            <AmpSecondaryColumn />
          </ServiceContext.Provider>
        </RequestContext.Provider>,
      );
      const head = Helmet.renderStatic();
      const tags = renderToStaticMarkup(
        <>
          {head.meta.toComponent()}
          {head.script.toComponent()}
        </>,
      );
      const html = `<!doctype html><html amp lang="en"><head><meta charset="utf-8"><title>Test</title><link rel="canonical" href="https://www.bbc.com/pidgin/articles/test"><meta name="viewport" content="width=device-width,minimum-scale=1,initial-scale=1"><style amp-boilerplate>${AMP_SCRIPT}</style><noscript><style amp-boilerplate>${AMP_NO_SCRIPT}</style></noscript><script async src="https://cdn.ampproject.org/v0.js"></script>${tags}</head><body>${body}</body></html>`;
      const runner = `const validator = require('amphtml-validator'); const html = require('fs').readFileSync(0, 'utf8'); validator.getInstance().then(instance => console.log(JSON.stringify(instance.validateString(html)))).catch(error => { console.error(error); process.exitCode = 1; });`;
      const output = execFileSync(process.execPath, ['-e', runner], {
        input: html,
        encoding: 'utf8',
        timeout: 30000,
      });
      const result = JSON.parse(output);
      expect(result.errors).toEqual([]);
      expect(result.status).toBe('PASS');
      const browserRunner = `
        const { chromium } = require('playwright');
        const html = require('fs').readFileSync(0, 'utf8');
        (async () => {
          const browser = await chromium.launch({ headless: true });
          try {
            const page = await browser.newPage();
            const errors = [];
            page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
            page.on('pageerror', error => errors.push(error.message));
            await page.route('https://www.bbc.com/pidgin/articles/test.amp', route => route.fulfill({ contentType: 'text/html', body: html }));
            await page.goto('https://www.bbc.com/pidgin/articles/test.amp');
            try {
              await page.locator('amp-list section').first().waitFor({ timeout: 20000 });
              const sections = page.locator('amp-list section');
              const links = page.locator('amp-list section a');
              const images = page.locator('amp-list section amp-img');
              const liveResult = {
                sections: await sections.count(),
                headline: await links.first().textContent(),
                href: await links.first().getAttribute('href'),
                image: await images.first().getAttribute('src'),
              };
              await page.context().route('**/fd/simorgh-bff?**', route => route.fulfill({
                contentType: 'application/json',
                headers: { 'access-control-allow-origin': '*' },
                body: JSON.stringify({ data: {
                  topStories: [
                    { type: 'cps', headlines: { headline: 'Audio story' }, locators: { assetUri: '/pidgin/audio' }, media: { format: 'audio', duration: 125 }, timestamp: Date.now() - 3 * 3600000 },
                    { type: 'tipo-live', headline: 'Live story', destinationUrl: '/pidgin/live', isLive: true },
                  ],
                  features: [
                    { type: 'cps', headlines: { headline: 'Feature story' }, locators: { assetUri: '/pidgin/feature' }, indexImage: { path: '/cpsprodpb/example.jpg', width: 320, height: 180, altText: 'Image description' } },
                  ],
                } }),
              }));
              await page.reload();
              await page.getByText('Audio story', { exact: false }).first().waitFor({ timeout: 20000 });
              console.log(JSON.stringify({
                ...liveResult,
                audioText: await page.locator('amp-list li').first().textContent(),
                audioIcon: await page.locator('amp-list li').first().locator('.external-svg').count(),
                liveText: await page.locator('amp-list li').nth(1).textContent(),
                alt: await page.locator('amp-list section amp-img').first().getAttribute('alt'),
                width: await page.locator('amp-list section amp-img').first().getAttribute('width'),
              }));
            } catch (error) { throw new Error(error.message + '\\n' + errors.join('\\n')); }
          } finally { await browser.close(); }
        })().catch(error => { console.error(error); process.exitCode = 1; });
      `;
      const browserOutput = execFileSync(
        process.execPath,
        ['-e', browserRunner],
        {
          input: html,
          encoding: 'utf8',
          timeout: 30000,
        },
      );
      const browserResult = JSON.parse(browserOutput);
      expect(browserResult.sections).toBe(2);
      expect(browserResult.headline).toBeTruthy();
      expect(browserResult.href).not.toContain('{{');
      expect(browserResult.image).toMatch(/^https:\/\//);
      expect(browserResult.audioText).toContain('2,05');
      expect(browserResult.audioText).toContain('3 hours wey don pass');
      expect(browserResult.audioIcon).toBeGreaterThan(0);
      expect(browserResult.liveText).toContain('As E Dey Happen');
      expect(browserResult.alt).toBe('Image description');
      expect(browserResult.width).toBe('320');
    } finally {
      Helmet.canUseDOM = true;
    }
  },
  35000,
);
