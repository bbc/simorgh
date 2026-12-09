import { GetServerSidePropsContext } from 'next';
import {
  MAX_ARTICLES_PER_SLICE,
  MIN_ARTICLES_PER_SLICE,
  PortraitVideoArticle,
  PortraitVideoPageData,
} from '#app/lib/config/portraitVideoPages';
import fetchConfig from '#app/lib/utilities/fetchConfig';
import { STATIC_PAGE } from '#app/routes/utils/pageTypes';
import { getServerSideProps } from './index.page';

jest.mock('#app/lib/utilities/fetchConfig');

type MockContext = GetServerSidePropsContext & {
  res: { statusCode: number; setHeader: jest.Mock };
};

const createMockContext = (service: string): MockContext =>
  ({
    query: { service, variant: null },
    res: { statusCode: 200, setHeader: jest.fn() },
    resolvedUrl: `/${service}/portrait-videos`,
  }) as unknown as MockContext;

const createArticle = (
  index: number,
  published = `2026-01-${String(index + 1).padStart(2, '0')}`,
): PortraitVideoArticle => ({
  url: `https://www.bbc.com/hausa/articles/article-${index}`,
  title: `Bidiyo, Article ${index}, Tsawon lokaci 1,00`,
  duration: 'PT1M',
  published,
  imgSrc: `https://ichef.bbci.co.uk/ace/ws/240/image-${index}.jpg.webp`,
  imgAlt: `Image ${index}`,
  videoId: `p${String(index).padStart(7, '0')}`,
  versionId: `p${String(index + 1).padStart(7, '0')}`,
});

const mockFetchConfig = fetchConfig as jest.MockedFunction<typeof fetchConfig>;

describe('Portrait videos - getServerSideProps', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns the BFF-backed Hausa dataset newest first and capped', async () => {
    const articles = Array.from(
      { length: MAX_ARTICLES_PER_SLICE + 2 },
      (_, index) => createArticle(index),
    ).reverse();

    mockFetchConfig.mockResolvedValue({
      data: {
        cxnyk32yqn4t: articles,
      },
    });

    const context = createMockContext('hausa');
    const result = await getServerSideProps(context);
    const props = (result as Record<string, unknown>).props as Record<
      string,
      unknown
    >;

    expect(props).toMatchObject({
      service: 'hausa',
      status: 200,
      pageType: STATIC_PAGE,
      pathname: '/hausa/portrait-videos',
    });
    expect(props.pageData).toMatchObject({
      pageTitle: 'Bidiyoyin tsaye',
      metadata: { type: STATIC_PAGE },
    });
    expect(context.res.setHeader).toHaveBeenCalledWith(
      'Cache-Control',
      expect.any(String),
    );

    const pageData = props.pageData as PortraitVideoPageData;
    const [slice] = pageData.slices;

    expect(slice.articles).toHaveLength(MAX_ARTICLES_PER_SLICE);
    expect(slice.articles[0]).toMatchObject({
      published: `2026-01-${MAX_ARTICLES_PER_SLICE + 2}`,
      title: `Article ${MAX_ARTICLES_PER_SLICE + 1}`,
    });
    expect(mockFetchConfig).toHaveBeenCalledWith({
      service: 'hausa',
      pagePath: '/hausa/portrait-videos',
      configType: 'portraitVideoTopics',
    });
  });

  it('uses supplied v2 topic titles and includes new upstream topics', async () => {
    mockFetchConfig.mockResolvedValue({
      data: {
        newTopicId: {
          title: 'Sabon batu',
          items: Array.from({ length: MIN_ARTICLES_PER_SLICE }, (_, index) =>
            createArticle(index),
          ),
        },
        tooSmallTopic: {
          title: 'Not enough videos',
          items: Array.from(
            { length: MIN_ARTICLES_PER_SLICE - 1 },
            (_, index) => createArticle(index),
          ),
        },
      },
    });

    const context = createMockContext('hausa');
    const result = await getServerSideProps(context);
    const props = (result as Record<string, unknown>).props as Record<
      string,
      unknown
    >;
    const pageData = props.pageData as PortraitVideoPageData;

    expect(pageData.slices).toEqual([
      expect.objectContaining({
        topicId: 'newTopicId',
        title: 'Sabon batu',
        articles: expect.arrayContaining([
          expect.objectContaining({ title: 'Article 0' }),
        ]),
      }),
    ]);
  });

  it('uses static titles only for legacy entries in a mixed response', async () => {
    mockFetchConfig.mockResolvedValue({
      data: {
        newTopicId: {
          title: 'Sabon batu',
          items: Array.from({ length: MIN_ARTICLES_PER_SLICE }, (_, index) =>
            createArticle(index),
          ),
        },
        c2dwqj031y7t: Array.from(
          { length: MIN_ARTICLES_PER_SLICE },
          (_, index) => createArticle(index),
        ),
        unknownLegacyTopic: Array.from(
          { length: MIN_ARTICLES_PER_SLICE },
          (_, index) => createArticle(index),
        ),
      },
    });

    const context = createMockContext('hausa');
    const result = await getServerSideProps(context);
    const props = (result as Record<string, unknown>).props as Record<
      string,
      unknown
    >;
    const pageData = props.pageData as PortraitVideoPageData;

    expect(
      pageData.slices.map(({ topicId, title }) => ({ topicId, title })),
    ).toEqual([
      { topicId: 'newTopicId', title: 'Sabon batu' },
      { topicId: 'c2dwqj031y7t', title: 'Kano' },
    ]);
  });

  it('returns 404 for services without a portrait video dataset', async () => {
    mockFetchConfig.mockResolvedValue({ data: {} });

    const context = createMockContext('zhongwen');
    const result = await getServerSideProps(context);

    expect((result as Record<string, unknown>).props).toMatchObject({
      service: 'zhongwen',
      status: 404,
      pathname: '/zhongwen/portrait-videos',
    });
    expect(context.res.statusCode).toBe(404);
  });

  it('returns 404 when a supported service has no configured topics', async () => {
    mockFetchConfig.mockResolvedValue({ data: {} });

    const context = createMockContext('hausa');
    const result = await getServerSideProps(context);

    expect((result as Record<string, unknown>).props).toMatchObject({
      service: 'hausa',
      status: 404,
      pathname: '/hausa/portrait-videos',
    });
    expect(context.res.statusCode).toBe(404);
  });

  it('returns the upstream error status when the BFF request fails', async () => {
    mockFetchConfig.mockRejectedValue(
      Object.assign(new Error('Upstream failure'), { status: 502 }),
    );

    const context = createMockContext('hausa');
    const result = await getServerSideProps(context);

    expect((result as Record<string, unknown>).props).toMatchObject({
      service: 'hausa',
      status: 502,
      pathname: '/hausa/portrait-videos',
    });
    expect(context.res.statusCode).toBe(502);
  });
});
