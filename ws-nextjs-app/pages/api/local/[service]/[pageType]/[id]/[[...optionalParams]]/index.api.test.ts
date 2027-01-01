/**
 * @jest-environment node
 */
import { testApiHandler } from 'next-test-api-route-handler';
import livePageData from '#data/pidgin/live/c7p765ynk9qt.json';
import dualScriptLivePageData from '#data/zhongwen/live/c0000000000t/simp.json';
import ugFormData from '#data/mundo/send/u50853489.json';
import russianAvEmbedData from '#data/russian/av-embeds/features-49881797.json';
import russianAvEmbedDataWithPid from '#data/russian/av-embeds/features-49881797/pid/p07q3wwl.json';
import * as pagesHandler from './index.api';

describe('API Routes', () => {
  const originalEnvironment = process.env.SIMORGH_APP_ENV;

  beforeEach(() => {
    process.env.SIMORGH_APP_ENV = 'local';
  });

  afterAll(() => {
    process.env.SIMORGH_APP_ENV = originalEnvironment;
  });

  it('should return Live Page data', async () => {
    await testApiHandler({
      pagesHandler,
      params: {
        service: 'pidgin',
        pageType: 'live',
        id: 'c7p765ynk9qt',
      },
      test: async ({ fetch }) => {
        await fetch({ method: 'GET' });
        const res = await fetch({ method: 'GET' });

        expect(res.status).toEqual(200);
        await expect(res.json()).resolves.toStrictEqual(livePageData);
      },
    });
  });

  it('should return Live Page data for a dual script service', async () => {
    await testApiHandler({
      pagesHandler,
      params: {
        service: 'zhongwen',
        pageType: 'live',
        id: 'c0000000000t',
        optionalParams: ['simp'],
      },
      test: async ({ fetch }) => {
        await fetch({ method: 'GET' });
        const res = await fetch({ method: 'GET' });

        expect(res.status).toEqual(200);
        await expect(res.json()).resolves.toStrictEqual(dualScriptLivePageData);
      },
    });
  });

  it('should return UGC Uploader form data', async () => {
    await testApiHandler({
      pagesHandler,
      params: {
        service: 'mundo',
        pageType: 'send',
        id: 'u50853489',
      },
      test: async ({ fetch }) => {
        await fetch({ method: 'GET' });
        const res = await fetch({ method: 'GET' });

        expect(res.status).toEqual(200);
        await expect(res.json()).resolves.toStrictEqual(ugFormData);
      },
    });
  });

  it('should return AV Embeds data', async () => {
    await testApiHandler({
      pagesHandler,
      params: {
        service: 'russian',
        pageType: 'av-embeds',
        id: 'features-49881797',
      },
      test: async ({ fetch }) => {
        await fetch({ method: 'GET' });
        const res = await fetch({ method: 'GET' });

        expect(res.status).toEqual(200);
        await expect(res.json()).resolves.toStrictEqual(russianAvEmbedData);
      },
    });
  });

  it('should return AV Embeds data with specific media ID', async () => {
    await testApiHandler({
      pagesHandler,
      params: {
        service: 'russian',
        pageType: 'av-embeds',
        id: 'features-49881797',
        optionalParams: ['pid', 'p07q3wwl'],
      },
      test: async ({ fetch }) => {
        await fetch({ method: 'GET' });
        const res = await fetch({ method: 'GET' });

        expect(res.status).toEqual(200);
        await expect(res.json()).resolves.toStrictEqual(
          russianAvEmbedDataWithPid,
        );
      },
    });
  });

  it('should return a 404 when the requested fixture does not exist', async () => {
    await testApiHandler({
      pagesHandler,
      params: {
        service: 'swahili',
        pageType: 'invalidType',
        id: 'u50853489',
      },
      test: async ({ fetch }) => {
        await fetch({ method: 'GET' });
        const res = await fetch({ method: 'GET' });

        expect(res.status).toEqual(404);
      },
    });
  });

  it.each([
    {
      service: '..',
      pageType: 'ws-nextjs-app',
      id: 'package',
    },
    {
      service: 'pidgin',
      pageType: 'live',
      id: '../../../package',
    },
    {
      service: 'pidgin',
      pageType: 'live',
      id: 'c7p765ynk9qt',
      optionalParams: ['../../../../package'],
    },
  ])('should only return data from the data directory: %j', async params => {
    await testApiHandler({
      pagesHandler,
      params,
      test: async ({ fetch }) => {
        const res = await fetch({ method: 'GET' });

        expect(res.status).toEqual(404);
        await expect(res.json()).resolves.toEqual({
          error: 'Data not found',
        });
      },
    });
  });

  it.each(['test', 'live'])(
    'should return a 404 for existing data in the %s environment',
    async environment => {
      process.env.SIMORGH_APP_ENV = environment;

      await testApiHandler({
        pagesHandler,
        params: {
          service: 'pidgin',
          pageType: 'live',
          id: 'c7p765ynk9qt',
        },
        test: async ({ fetch }) => {
          const res = await fetch({ method: 'GET' });

          expect(res.status).toEqual(404);
        },
      });
    },
  );
});
