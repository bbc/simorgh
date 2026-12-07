import { GetServerSidePropsContext } from 'next';
import { UGC_PAGE } from '#app/routes/utils/pageTypes';
import hindiFormFixture from '#data/hindi/send/u50853345.json';
import * as getPageDataModule from '../../../../utilities/pageRequests/getPageData';
import { getServerSideProps as handleUGCRoute } from './[[...variant]].page';

jest.mock('../../../../utilities/pageRequests/getPageData');
jest.mock('#utilities/pageRequests/getRequestProps', () => ({
  __esModule: true,
  default: jest.fn().mockResolvedValue({}),
}));

describe('handleUGCRoute', () => {
  const mockGetServerSidePropsContext = {
    req: {
      headers: {},
    } as unknown as GetServerSidePropsContext['req'],
    res: {
      setHeader: jest.fn(),
      removeHeader: jest.fn(),
      on: jest.fn(),
    } as unknown as GetServerSidePropsContext['res'],
    resolvedUrl: '/hindi/send/u50853345',
    query: { service: 'hindi', id: 'u50853345' },
  } satisfies GetServerSidePropsContext;

  beforeEach(() => {
    jest.restoreAllMocks();
    jest.clearAllMocks();
    jest.spyOn(getPageDataModule, 'default').mockResolvedValue({
      data: {
        pageData: hindiFormFixture.data,
        status: 200,
      },
    });
  });

  it('provides a non-identifying ATI page identifier for UGC component events', async () => {
    const result = await handleUGCRoute(mockGetServerSidePropsContext);

    expect(result.props.pageType).toBe(UGC_PAGE);
    expect(result.props.pageData.metadata.atiAnalytics).toEqual({
      pageIdentifier: 'hindi.send.page',
    });
    expect(
      result.props.pageData.metadata.atiAnalytics.pageIdentifier,
    ).not.toContain('u50853345');
  });
});
