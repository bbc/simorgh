import * as fetchPageData from '#app/routes/utils/fetchPageData';
import * as fetchDataFromBFF from '#app/routes/utils/fetchDataFromBFF';
import { SECONDARY_DATA_TIMEOUT } from '#app/lib/utilities/getFetchTimeouts';
import getPageData from './getPageData';

const agent = { cert: 'cert', ca: 'ca', key: 'key' };

jest.mock('#utilities/getAgent', () => jest.fn(() => Promise.resolve(agent)));
jest.mock('#app/routes/utils/fetchPageData');
jest.mock('#app/lib/utilities/fetchToggles');
jest.mock('#app/routes/utils/fetchDataFromBFF', () => {
  const originalModule = jest.requireActual(
    '#app/routes/utils/fetchDataFromBFF',
  );
  return {
    __esModule: true,
    ...originalModule,
  };
});

describe('getPageData', () => {
  beforeEach(() => {
    jest.restoreAllMocks();
  });

  it('passes an explicit secondary-data timeout to the BFF fetch', async () => {
    const fetchDataFromBFFSpy = jest
      .spyOn(fetchDataFromBFF, 'default')
      .mockResolvedValue({ status: 200, json: { data: { curations: [] } } });

    await getPageData({
      id: '/hausa',
      service: 'hausa',
      resolvedUrl: '/hausa',
      pageType: 'home',
      timeout: SECONDARY_DATA_TIMEOUT,
    });

    expect(fetchDataFromBFFSpy).toHaveBeenCalledWith(
      expect.objectContaining({ timeout: SECONDARY_DATA_TIMEOUT }),
    );
  });

  describe('UGC Page Data', () => {
    it('Returns page data and status 200 for a valid page', async () => {
      const fetchDataResponse = { title: 'UGC Form Title!' };

      jest.spyOn(fetchPageData, 'default').mockResolvedValue({
        status: 200,
        json: { data: fetchDataResponse },
      });

      const { data: actualData } = await getPageData({
        id: 'u50853489',
        service: 'mundo',
        variant: undefined,
        rendererEnv: undefined,
        resolvedUrl: '/mundo/send/u50853489',
        pageType: 'ugcForm',
      });

      expect(actualData).toStrictEqual({
        pageData: fetchDataResponse,
        status: 200,
      });
    });

    it('Cleans malicious query parameters', async () => {
      const fetchDataResponse = { title: 'UGC Form Title!' };

      jest.spyOn(fetchPageData, 'default').mockResolvedValue({
        status: 200,
        json: { data: fetchDataResponse },
      });

      const fetchDataFromBFFSpy = jest.spyOn(fetchDataFromBFF, 'default');

      await getPageData({
        id: 'u50853489',
        service: 'mundo',
        variant: undefined,
        rendererEnv: 'live&evilParam=evil',
        resolvedUrl: '/mundo/send/u50853489',
        pageType: 'ugcForm',
      });

      expect(fetchDataFromBFFSpy.mock.calls[0][0].pathname).toEqual(
        'u50853489?renderer_env=live',
      );
    });

    it('Returns page data and status 404 for an invalid page', async () => {
      const errorMessage = 'Something went wrong!';

      jest.spyOn(fetchPageData, 'default').mockRejectedValue({
        message: errorMessage,
        status: 404,
      });

      const { data: actualData } = await getPageData({
        id: 'u50853489',
        service: 'mundo',
        variant: undefined,
        rendererEnv: undefined,
        resolvedUrl: '/mundo/send/u50853489',
        pageType: 'ugcForm',
      });

      expect(actualData).toStrictEqual({
        error: errorMessage,
        status: 404,
      });
    });
  });
});
