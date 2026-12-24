import { GetServerSidePropsContext } from 'next';
import getPageData from '#utilities/pageRequests/getPageData';
import { getServerSideProps } from './[[...variant]].page';

jest.mock('#utilities/pageRequests/getPageData');
jest.mock('#utilities/pageRequests/withRequestProps', () => ({
  __esModule: true,
  default: (handler: unknown) => handler,
}));

const mockGetPageData = getPageData as jest.MockedFunction<typeof getPageData>;

const createContext = () =>
  ({
    query: { service: 'mundo', id: 'u50853489' },
    resolvedUrl: '/mundo/send/u50853489',
    req: { headers: {} },
    res: { setHeader: jest.fn(), statusCode: 200 },
  }) as unknown as GetServerSidePropsContext;

describe('UGC page getServerSideProps', () => {
  it.each`
    upstreamStatus | expectedStatus
    ${200}         | ${200}
    ${404}         | ${404}
    ${500}         | ${500}
    ${undefined}   | ${500}
  `(
    'responds with $expectedStatus when the upstream status is $upstreamStatus',
    async ({ upstreamStatus, expectedStatus }) => {
      mockGetPageData.mockResolvedValue({
        data: { status: upstreamStatus, error: 'message' },
      });
      const context = createContext();

      const result = await getServerSideProps(context);

      expect(context.res.statusCode).toBe(expectedStatus);
      expect(result).toEqual({
        props: expect.objectContaining({ status: expectedStatus }),
      });
    },
  );
});
