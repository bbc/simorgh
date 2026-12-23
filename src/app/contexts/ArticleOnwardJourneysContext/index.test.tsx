import { useEffect, useState } from 'react';
import {
  act,
  render,
  waitFor,
} from '#app/components/react-testing-library-with-providers';
import { Article } from '#app/models/types/optimo';
import { ARTICLE_PAGE } from '#app/routes/utils/pageTypes';
import { RequestContextProvider } from '../RequestContext';
import {
  ArticleOnwardJourneysProvider,
  ONWARD_JOURNEYS,
  OnwardJourney,
  useArticleOnwardJourneys,
  useOnwardJourneyRequest,
} from '.';

jest.mock('#app/lib/utilities/getEnvConfig', () => ({
  getEnvConfig: jest.fn(() => ({
    WEB_CDN_URL: 'https://www.test.bbc.com',
  })),
}));

const article = {
  content: { model: { blocks: [] } },
  metadata: {
    consumableAsSFV: true,
    lastPublished: 0,
    topics: [{ topicId: 'country-topic', topicName: 'Country topic' }],
  },
  mostRead: null,
  promo: { headlines: { seoHeadline: '' } },
} as unknown as Article;

const ArticleData = ({ pageData }: { pageData: Article }) => {
  const currentArticle = useArticleOnwardJourneys(pageData);

  return (
    <>
      <output data-testid="top-stories">
        {currentArticle.secondaryColumn?.topStories?.length ?? 0}
      </output>
      <output data-testid="most-read">
        {currentArticle.mostRead?.items?.length ?? 0}
      </output>
      <output data-testid="latest-media">
        {currentArticle.secondaryColumn?.latestMedia?.length ?? 0}
      </output>
      <output data-testid="latest-media-ids">
        {currentArticle.secondaryColumn?.latestMedia
          ?.map(item => item.id)
          .join(',')}
      </output>
      <output data-testid="country-topic">
        {currentArticle.countryTopicIdToReorder ?? ''}
      </output>
    </>
  );
};

const RequestOnwardJourneys = ({
  onwardJourneys,
}: {
  onwardJourneys: OnwardJourney[];
}) => {
  const context = useOnwardJourneyRequest();

  useEffect(() => {
    onwardJourneys.forEach(onwardJourney => {
      context?.requestOnwardJourney(onwardJourney);
    });
  }, [context, onwardJourneys]);

  return null;
};

const TestApp = ({
  country,
  onwardJourneys = [],
  pageData = article,
  isAmp = false,
  isApp = false,
  isLite = false,
  children,
}: {
  country?: string;
  onwardJourneys?: OnwardJourney[];
  pageData?: Article;
  isAmp?: boolean;
  isApp?: boolean;
  isLite?: boolean;
  children?: React.ReactNode;
}) => (
  <RequestContextProvider
    service="pidgin"
    pageType={ARTICLE_PAGE}
    pathname="/pidgin/articles/cvpde7nqj92o"
    country={country}
    isAmp={isAmp}
    isApp={isApp}
    isLite={isLite}
  >
    <ArticleOnwardJourneysProvider pageData={pageData} pageType={ARTICLE_PAGE}>
      <RequestOnwardJourneys onwardJourneys={onwardJourneys} />
      <ArticleData pageData={pageData} />
      {children}
    </ArticleOnwardJourneysProvider>
  </RequestContextProvider>
);

const mockFetch = jest.fn();

const PendingMostRead = () => {
  const context = useOnwardJourneyRequest();
  const [isResolved, setIsResolved] = useState(false);

  useEffect(() => {
    context?.requestOnwardJourney('mostRead').then(() => setIsResolved(true));
  }, [context]);

  return (
    <output data-testid="request-status">
      {isResolved ? 'resolved' : 'pending'}
    </output>
  );
};

describe('ArticleOnwardJourneysProvider', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = mockFetch;
  });

  it('fetches and combines canonical article onward journey data', async () => {
    mockFetch.mockImplementation((input: string) => {
      const onwardJourney = new URL(input).searchParams.get('onwardJourney');
      const responseData: Record<string, unknown> = {
        topStoriesAndFeatures: {
          topStories: [{ id: 'top-story' }],
          features: [{ id: 'feature' }],
        },
        mostRead: { items: [{ id: 'most-read' }] },
        portraitVideo: null,
        videoCuration: null,
        countryCuration: {
          topicId: 'country-topic',
          summaries: [],
        },
        latestMedia: [
          {
            id: 'latest-media',
            title: 'Latest media',
            description: 'Latest media description',
            link: '/pidgin/watch/c1234567890o',
            imageUrl: 'https://ichef.bbci.co.uk/{width}/image.jpg',
            duration: 'PT1M',
            firstPublished: '2026-01-01T00:00:00Z',
            type: 'video',
          },
        ],
      };

      return Promise.resolve({
        ok: true,
        json: async () => ({ data: responseData[onwardJourney ?? ''] }),
      });
    });

    const { getByTestId } = render(
      <TestApp country="ng" onwardJourneys={[...ONWARD_JOURNEYS]} />,
      { toggles: { clientSideOjs: { enabled: true } } },
    );

    await waitFor(() => {
      expect(getByTestId('top-stories')).toHaveTextContent('1');
    });

    expect(getByTestId('most-read')).toHaveTextContent('1');
    expect(getByTestId('latest-media')).toHaveTextContent('1');
    expect(getByTestId('country-topic')).toHaveTextContent('country-topic');

    const onwardJourneys = mockFetch.mock.calls.map(([input]) =>
      new URL(input as string).searchParams.get('onwardJourney'),
    );

    expect(onwardJourneys).toEqual(
      expect.arrayContaining([
        'topStoriesAndFeatures',
        'mostRead',
        'portraitVideo',
        'videoCuration',
        'countryCuration',
        'latestMedia',
      ]),
    );
  });

  it('handles the indexed Latest Media response and excludes the current article', async () => {
    const item = {
      title: 'Latest media',
      description: 'Latest media description',
      link: '/pidgin/watch/c1234567890o',
      imageUrl: 'https://ichef.bbci.co.uk/{width}/image.jpg',
      duration: 'PT1M',
      firstPublished: '2026-01-01T00:00:00Z',
      type: 'video',
    };
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        data: {
          0: { ...item, id: 'cvpde7nqj92o' },
          1: { ...item, id: 'c1234567890o' },
        },
      }),
    });

    const { getByTestId } = render(
      <TestApp onwardJourneys={['latestMedia']} />,
      { toggles: { clientSideOjs: { enabled: true } } },
    );

    await waitFor(() => {
      expect(getByTestId('latest-media')).toHaveTextContent('1');
    });
    expect(getByTestId('latest-media-ids')).toHaveTextContent('c1234567890o');
    const requestUrl = new URL(mockFetch.mock.calls[0][0] as string);
    expect(requestUrl.searchParams.get('onwardJourney')).toBe('latestMedia');
    expect(requestUrl.searchParams.has('id')).toBe(false);
  });

  it('does not request country curation without a country', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => ({ data: null }),
    });

    render(<TestApp onwardJourneys={[...ONWARD_JOURNEYS]} />, {
      toggles: { clientSideOjs: { enabled: true } },
    });

    await waitFor(() => expect(mockFetch).toHaveBeenCalled());

    const onwardJourneys = mockFetch.mock.calls.map(([input]) =>
      new URL(input as string).searchParams.get('onwardJourney'),
    );

    expect(onwardJourneys).not.toContain('countryCuration');
  });

  it('does not request onward journeys before their placeholders trigger them', () => {
    render(<TestApp country="ng" />, {
      toggles: { clientSideOjs: { enabled: true } },
    });

    expect(mockFetch).not.toHaveBeenCalled();
  });

  it.each<{
    description: string;
    toggles: Record<string, { enabled: boolean }>;
  }>([
    { description: 'missing', toggles: {} },
    {
      description: 'disabled',
      toggles: { clientSideOjs: { enabled: false } },
    },
  ])(
    'preserves server-fetched data without client requests when clientSideOjs is $description',
    ({ toggles }) => {
      const { getByTestId } = render(
        <TestApp
          country="ng"
          onwardJourneys={[...ONWARD_JOURNEYS]}
          pageData={{
            ...article,
            mostRead: {
              lastRecordTimeStamp: '2026-12-01T00:00:00.000Z',
              items: [
                {
                  id: 'server-most-read',
                  rank: 1,
                  href: '/pidgin/articles/c1234567890o',
                  title: 'Server Most Read',
                  timestamp: 0,
                },
              ],
            },
          }}
        />,
        { toggles },
      );

      expect(mockFetch).not.toHaveBeenCalled();
      expect(getByTestId('most-read')).toHaveTextContent('1');
    },
  );

  it.each(['isAmp', 'isApp', 'isLite'])(
    'does not fetch client-side onward journeys for %s with clientSideOjs enabled',
    platform => {
      render(
        <TestApp
          {...{ [platform]: true }}
          country="ng"
          onwardJourneys={[...ONWARD_JOURNEYS]}
        />,
        { toggles: { clientSideOjs: { enabled: true } } },
      );

      expect(mockFetch).not.toHaveBeenCalled();
    },
  );

  it.each(['null', 'non-OK'])(
    'handles %s country curation when the article has no topics',
    async responseType => {
      mockFetch.mockResolvedValue({
        ok: responseType !== 'non-OK',
        json: async () => ({ data: null }),
      });
      const { getByTestId } = render(
        <TestApp
          country="ng"
          onwardJourneys={['countryCuration']}
          pageData={{
            ...article,
            metadata: { ...article.metadata, topics: [] },
          }}
        />,
        { toggles: { clientSideOjs: { enabled: true } } },
      );

      await waitFor(() => expect(mockFetch).toHaveBeenCalledTimes(1));
      expect(getByTestId('country-topic')).toBeEmptyDOMElement();
    },
  );

  it('preserves fetched Top Stories when video curation resolves first', async () => {
    let resolveTopStories!: (response: unknown) => void;
    mockFetch.mockImplementation((input: string) => {
      if (
        new URL(input).searchParams.get('onwardJourney') ===
        'topStoriesAndFeatures'
      ) {
        return new Promise(resolve => {
          resolveTopStories = resolve;
        });
      }
      return Promise.resolve({
        ok: true,
        json: async () => ({ data: { summaries: [] } }),
      });
    });
    const { getByTestId } = render(
      <TestApp onwardJourneys={['videoCuration', 'topStoriesAndFeatures']} />,
      { toggles: { clientSideOjs: { enabled: true } } },
    );

    await waitFor(() => expect(mockFetch).toHaveBeenCalledTimes(2));
    await act(async () => {
      resolveTopStories({
        ok: true,
        json: async () => ({
          data: {
            topStories: [{ id: 'top-story' }],
            features: [{ id: 'feature' }],
          },
        }),
      });
    });

    expect(getByTestId('top-stories')).toHaveTextContent('1');
  });

  it('keeps duplicate Most Read requests pending across another journey update', async () => {
    let resolveMostRead!: (response: unknown) => void;
    mockFetch.mockImplementation((input: string) => {
      if (new URL(input).searchParams.get('onwardJourney') === 'mostRead') {
        return new Promise(resolve => {
          resolveMostRead = resolve;
        });
      }
      return Promise.resolve({
        ok: true,
        json: async () => ({ data: { topStories: [{ id: 'top-story' }] } }),
      });
    });
    const { getByTestId } = render(
      <TestApp onwardJourneys={['mostRead', 'topStoriesAndFeatures']}>
        <PendingMostRead />
      </TestApp>,
      { toggles: { clientSideOjs: { enabled: true } } },
    );

    await waitFor(() =>
      expect(getByTestId('top-stories')).toHaveTextContent('1'),
    );
    expect(getByTestId('request-status')).toHaveTextContent('pending');
    expect(mockFetch).toHaveBeenCalledTimes(2);

    await act(async () => {
      resolveMostRead({
        ok: true,
        json: async () => ({ data: { items: [{ id: 'most-read' }] } }),
      });
    });

    expect(getByTestId('request-status')).toHaveTextContent('resolved');
    expect(getByTestId('most-read')).toHaveTextContent('1');
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });
});
