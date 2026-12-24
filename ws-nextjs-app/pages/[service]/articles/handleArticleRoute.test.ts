import pidginMediaArticleFixtureData from '#data/pidgin/articles/cvpde7nqj92o.json';
import hausaArticleFixtureData from '#data/hausa/articles/c2nr6xqmnewo.json';
import { GetServerSidePropsContext } from 'next';
import { IncomingMessage, ServerResponse } from 'node:http';
import { Socket } from 'node:net';
import { ToggleDefinition } from '#app/models/types/global';
import articleToMarkdown from '#app/utilities/articleToMarkdown';
import localToggles from '#app/lib/config/toggles/localConfig';
import * as shouldRender from '../../../utilities/shouldRender';
import * as getPageDataModule from '../../../utilities/pageRequests/getPageData';
import handleArticleRoute from './handleArticleRoute';

jest.mock('../../../utilities/pageRequests/getPageData');
jest.mock('../../../utilities/shouldRender', () => {
  const originalModule = jest.requireActual('../../../utilities/shouldRender');
  return {
    __esModule: true,
    ...originalModule,
  };
});

describe('handleArticleRoute', () => {
  const mostReadItem = {
    id: 'urn:bbc:optimo:asset:c1234567890o',
    rank: 1,
    title: 'Most Read story',
    href: 'https://www.bbc.com/pidgin/articles/c1234567890o',
    timestamp: '2026-11-16T00:00:00.000Z',
  };
  const generatedWsoj = {
    type: 'wsoj',
    model: {
      type: 'recommendations',
      data: [
        {
          id: mostReadItem.id,
          title: mostReadItem.title,
          href: mostReadItem.href,
        },
      ],
    },
  };
  const pageDataWithGeneratedWsoj = {
    ...pidginMediaArticleFixtureData.data,
    article: {
      ...pidginMediaArticleFixtureData.data.article,
      content: {
        ...pidginMediaArticleFixtureData.data.article.content,
        model: {
          ...pidginMediaArticleFixtureData.data.article.content.model,
          blocks: [
            ...pidginMediaArticleFixtureData.data.article.content.model.blocks,
            generatedWsoj,
          ],
        },
      },
    },
    secondaryData: {
      ...pidginMediaArticleFixtureData.data.secondaryData,
      mostRead: {
        items: [mostReadItem],
        lastRecordTimeStamp: '2026-11-16T00:00:00.000Z',
      },
    },
  };
  const mockSetHeader = jest.fn();
  const mockGetServerSidePropsContext = {
    req: {
      headers: {},
    } as unknown as GetServerSidePropsContext['req'],
    res: {
      setHeader: mockSetHeader,
      removeHeader: jest.fn(),
    } as unknown as GetServerSidePropsContext['res'],
    resolvedUrl: '/pidgin/articles/cvpde7nqj92o',
    query: { service: 'pidgin' },
  } satisfies GetServerSidePropsContext;
  beforeEach(() => {
    jest.restoreAllMocks();
    jest.clearAllMocks();
    jest.spyOn(getPageDataModule, 'default').mockResolvedValue({
      data: {
        pageData: pageDataWithGeneratedWsoj,
        status: 200,
      },
    });
  });

  describe('Markdown requests', () => {
    const createContext = (path = '/pidgin/articles/cvpde7nqj92o.md') => {
      const req = Object.assign(new IncomingMessage(new Socket()), {
        cookies: {},
        url: path,
      });
      const res = new ServerResponse(req);
      res.setHeader('Link', '<https://ichef.bbci.co.uk>; rel="preconnect"');
      jest.spyOn(res, 'end').mockReturnValue(res);

      return {
        ...mockGetServerSidePropsContext,
        req,
        res,
        resolvedUrl: path,
      };
    };

    it('serves Markdown and appends the canonical link without losing resource hints', async () => {
      const context = createContext(
        '/pidgin/articles/cvpde7nqj92o.md?renderer_env=test',
      );
      const markdown = articleToMarkdown({
        article: pidginMediaArticleFixtureData.data.article,
        canonicalUrl: 'https://www.bbc.com/pidgin/articles/cvpde7nqj92o',
      });

      await handleArticleRoute(context, {
        toggles: { renderMarkDown: { enabled: true } },
      });

      expect(context.res.statusCode).toBe(200);
      expect(context.res.getHeader('Content-Type')).toBe(
        'text/markdown; charset=utf-8',
      );
      expect(context.res.getHeader('Link')).toBe(
        '<https://ichef.bbci.co.uk>; rel="preconnect", <https://www.bbc.com/pidgin/articles/cvpde7nqj92o>; rel="canonical"',
      );
      expect(context.res.getHeader('Cache-Control')).toContain('public');
      expect(context.res.getHeader('x-markdown-tokens')).toBe(
        Math.floor(markdown.length / 3),
      );
      expect(context.res.end).toHaveBeenCalledWith(markdown);
      expect(markdown).toMatch(/^---\ntitle: /);
      expect(markdown).toContain(
        'canonical: "https://www.bbc.com/pidgin/articles/cvpde7nqj92o"',
      );
      expect(getPageDataModule.default).toHaveBeenCalledWith(
        expect.objectContaining({ id: '/pidgin/articles/cvpde7nqj92o' }),
      );
    });

    it('uses the article metadata canonical URL for the Link header and front matter', async () => {
      const canonicalUrl = 'https://www.bbc.com/pidgin/canonical-article';
      jest.spyOn(shouldRender, 'default').mockReturnValue({
        hasRequestSucceeded: true,
        status: 200,
      });
      jest.spyOn(getPageDataModule, 'default').mockResolvedValueOnce({
        data: {
          pageData: {
            ...pidginMediaArticleFixtureData.data,
            article: {
              ...pidginMediaArticleFixtureData.data.article,
              metadata: {
                ...pidginMediaArticleFixtureData.data.article.metadata,
                locators: { canonicalUrl },
              },
            },
          },
          status: 200,
        },
      });
      const context = createContext();

      await handleArticleRoute(context, {
        toggles: { renderMarkDown: { enabled: true } },
      });

      expect(context.res.getHeader('Link')).toBe(
        `<https://ichef.bbci.co.uk>; rel="preconnect", <${canonicalUrl}>; rel="canonical"`,
      );
      expect(context.res.end).toHaveBeenCalledWith(
        expect.stringContaining(`canonical: "${canonicalUrl}"`),
      );
    });

    it('preserves multiple existing Link values in a single header', async () => {
      const context = createContext();
      context.res.setHeader('Link', [
        '<https://ichef.bbci.co.uk>; rel="preconnect"',
        '<https://example.com>; rel="dns-prefetch"',
      ]);

      await handleArticleRoute(context, {
        toggles: { renderMarkDown: { enabled: true } },
      });

      expect(context.res.getHeader('Link')).toBe(
        '<https://ichef.bbci.co.uk>; rel="preconnect", <https://example.com>; rel="dns-prefetch", <https://www.bbc.com/pidgin/articles/cvpde7nqj92o>; rel="canonical"',
      );
    });

    it('sets the canonical Link when no resource hints are present', async () => {
      const context = createContext();
      context.res.removeHeader('Link');

      await handleArticleRoute(context, {
        toggles: { renderMarkDown: { enabled: true } },
      });

      expect(context.res.getHeader('Link')).toBe(
        '<https://www.bbc.com/pidgin/articles/cvpde7nqj92o>; rel="canonical"',
      );
    });

    it.each<{
      description: string;
      toggles: Record<string, ToggleDefinition>;
    }>([
      { description: 'missing', toggles: {} },
      {
        description: 'disabled',
        toggles: { renderMarkDown: { enabled: false } },
      },
    ])('returns 404 when the toggle is $description', async ({ toggles }) => {
      const context = createContext();

      const result = await handleArticleRoute(context, { toggles });

      expect(context.res.statusCode).toBe(404);
      expect(result.props.status).toBe(404);
      expect(getPageDataModule.default).not.toHaveBeenCalled();
      expect(context.res.end).not.toHaveBeenCalled();
      expect(context.res.getHeader('Content-Type')).toBeUndefined();
    });

    it.each(['russian', 'pidgin'] as const)(
      'enables %s using the local stub toggle',
      async service => {
        const context = {
          ...createContext(`/${service}/articles/cvpde7nqj92o.md`),
          query: { service },
        };
        jest.spyOn(shouldRender, 'default').mockReturnValue({
          hasRequestSucceeded: true,
          status: 200,
        });

        await handleArticleRoute(context, {
          toggles: { renderMarkDown: localToggles.renderMarkDown },
        });

        expect(context.res.end).toHaveBeenCalledWith(expect.any(String));
      },
    );

    it('preserves script variants in data requests and canonical links', async () => {
      const context = {
        ...createContext('/serbian/articles/cvpde7nqj92o/lat.md'),
        query: { service: 'serbian' },
      };
      jest.spyOn(getPageDataModule, 'default').mockResolvedValueOnce({
        data: {
          pageData: {
            ...pidginMediaArticleFixtureData.data,
            article: {
              ...pidginMediaArticleFixtureData.data.article,
              metadata: {
                ...pidginMediaArticleFixtureData.data.article.metadata,
                locators: {
                  ...pidginMediaArticleFixtureData.data.article.metadata
                    .locators,
                  canonicalUrl: undefined,
                },
              },
            },
          },
          status: 200,
        },
      });
      jest.spyOn(shouldRender, 'default').mockReturnValue({
        hasRequestSucceeded: true,
        status: 200,
      });

      await handleArticleRoute(context, {
        toggles: { renderMarkDown: { enabled: true } },
      });

      expect(context.res.getHeader('Link')).toContain(
        '<https://www.bbc.com/serbian/articles/cvpde7nqj92o/lat>; rel="canonical"',
      );
      expect(getPageDataModule.default).toHaveBeenCalledWith(
        expect.objectContaining({
          id: '/serbian/articles/cvpde7nqj92o/lat',
          variant: 'lat',
        }),
      );
    });

    it.each([404, 500])(
      'does not render Markdown for an article error (%s)',
      async status => {
        jest.spyOn(shouldRender, 'default').mockReturnValue({
          hasRequestSucceeded: false,
          status,
        });
        const context = createContext();

        const result = await handleArticleRoute(context, {
          toggles: { renderMarkDown: { enabled: true } },
        });

        expect(result.props.status).toBe(status);
        expect(context.res.end).not.toHaveBeenCalled();
        expect(context.res.getHeader('Content-Type')).toBeUndefined();
      },
    );

    it('does not render Markdown for an ordinary article even when enabled', async () => {
      const context = createContext('/pidgin/articles/cvpde7nqj92o');

      const result = await handleArticleRoute(context, {
        toggles: { renderMarkDown: { enabled: true } },
      });

      expect(result.props.pageType).toBe('mediaArticle');
      expect(context.res.end).not.toHaveBeenCalled();
      expect(context.res.getHeader('Link')).toContain(
        'rel="alternate"; type="text/markdown"',
      );
    });

    it.each([
      [
        '/pidgin/articles/cvpde7nqj92o?renderer_env=test',
        '/pidgin/articles/cvpde7nqj92o.md',
      ],
      [
        '/serbian/articles/cvpde7nqj92o/lat',
        '/serbian/articles/cvpde7nqj92o/lat.md',
      ],
      ['/pidgin/watch/cvpde7nqj92o', '/pidgin/articles/cvpde7nqj92o.md'],
      ['/pidgin/listen/cvpde7nqj92o', '/pidgin/articles/cvpde7nqj92o.md'],
    ])(
      'advertises Markdown for %s and preserves resource hints',
      async (path, markdownPath) => {
        const context = createContext(path);
        context.req.headers['bbc-origin'] = 'https://www.bbc.com';
        jest.spyOn(shouldRender, 'default').mockReturnValue({
          hasRequestSucceeded: true,
          status: 200,
        });

        await handleArticleRoute(context, {
          toggles: { renderMarkDown: { enabled: true } },
        });

        expect(context.res.getHeader('Link')).toBe(
          `<https://ichef.bbci.co.uk>; rel="preconnect", <https://www.bbc.com${markdownPath}>; rel="alternate"; type="text/markdown"`,
        );
      },
    );

    it('uses the local Next.js origin and preserves multiple existing links', async () => {
      const context = createContext('/pidgin/articles/cvpde7nqj92o');
      context.req.headers['bbc-origin'] = 'http://localhost:9000';
      context.res.setHeader('Link', [
        '<https://ichef.bbci.co.uk>; rel="preconnect"',
        '<https://example.com>; rel="dns-prefetch"',
      ]);

      await handleArticleRoute(context, {
        toggles: { renderMarkDown: { enabled: true } },
      });

      expect(context.res.getHeader('Link')).toBe(
        '<https://ichef.bbci.co.uk>; rel="preconnect", <https://example.com>; rel="dns-prefetch", <http://localhost:7081/pidgin/articles/cvpde7nqj92o.md>; rel="alternate"; type="text/markdown"',
      );
    });

    it.each([
      ['/pidgin/articles/cvpde7nqj92o', {}],
      ['/pidgin/articles/cvpde7nqj92o', { renderMarkDown: { enabled: false } }],
      [
        '/pidgin/articles/cvpde7nqj92o.amp',
        { renderMarkDown: { enabled: true } },
      ],
      [
        '/pidgin/articles/cvpde7nqj92o.lite',
        { renderMarkDown: { enabled: true } },
      ],
      ['/pidgin/watch/cvpde7nqj92o.app', { renderMarkDown: { enabled: true } }],
    ])(
      'does not advertise Markdown for %s with these toggles',
      async (path, toggles) => {
        const context = createContext(path);

        await handleArticleRoute(context, { toggles });

        expect(context.res.getHeader('Link')).toBe(
          '<https://ichef.bbci.co.uk>; rel="preconnect"',
        );
      },
    );

    it('does not advertise Markdown on error responses', async () => {
      jest.spyOn(shouldRender, 'default').mockReturnValue({
        hasRequestSucceeded: false,
        status: 404,
      });
      const context = createContext('/pidgin/articles/cvpde7nqj92o');

      await handleArticleRoute(context, {
        toggles: { renderMarkDown: { enabled: true } },
      });

      expect(context.res.getHeader('Link')).toBe(
        '<https://ichef.bbci.co.uk>; rel="preconnect"',
      );
    });
  });

  it('returns correct page type if consumableAsSFV is true', async () => {
    const result = await handleArticleRoute(mockGetServerSidePropsContext);
    expect(result.props.pageType).toEqual('mediaArticle');
  });

  it('leaves onward journey data to the client on canonical pages', async () => {
    const result = await handleArticleRoute(mockGetServerSidePropsContext, {
      toggles: { clientSideOjs: { enabled: true } },
    });
    const { pageData } = result.props;

    if (!pageData) throw new Error('Expected article page data');

    expect(pageData.secondaryColumn).toBeUndefined();
    expect(pageData.mostRead).toBeUndefined();
    const wsojBlocks = pageData.content.model.blocks.filter(
      block => block.type === 'wsoj',
    );
    const wsojModel = wsojBlocks[wsojBlocks.length - 1]?.model;

    expect(wsojModel).toEqual(
      expect.objectContaining({
        onwardJourney: 'mostRead',
      }),
    );
    expect(wsojModel).not.toHaveProperty('data');
  });

  it.each<{
    description: string;
    toggles: Record<string, ToggleDefinition>;
  }>([
    { description: 'missing', toggles: {} },
    {
      description: 'disabled',
      toggles: { clientSideOjs: { enabled: false } },
    },
  ])(
    'keeps server-fetched onward journeys when clientSideOjs is $description',
    async ({ toggles }) => {
      const result = await handleArticleRoute(mockGetServerSidePropsContext, {
        toggles,
      });
      const { pageData } = result.props;
      const { secondaryData } = pageDataWithGeneratedWsoj;

      expect(pageData).toEqual(
        expect.objectContaining({
          secondaryColumn: {
            topStories: secondaryData.topStories,
            features: secondaryData.features,
            latestMedia: null,
            mediaCuration: null,
            billboardCuration: null,
          },
          mostRead: secondaryData.mostRead,
          portraitVideoItems: null,
          countryCuration: null,
          countryTopicIdToReorder: null,
        }),
      );
      expect(pageData?.content.model.blocks).toContainEqual(generatedWsoj);
    },
  );

  it('keeps onward journey data in the response for app pages with clientSideOjs enabled', async () => {
    const request = {
      ...mockGetServerSidePropsContext,
      resolvedUrl: '/pidgin/articles/cvpde7nqj92o.app',
    } satisfies GetServerSidePropsContext;

    const result = await handleArticleRoute(request, {
      toggles: { clientSideOjs: { enabled: true } },
    });
    const { pageData } = result.props;

    expect(pageData?.secondaryColumn).toEqual(
      expect.objectContaining({
        topStories: expect.anything(),
      }),
    );
    expect(pageData?.mostRead).toEqual(
      pageDataWithGeneratedWsoj.secondaryData.mostRead,
    );
    expect(pageData?.content.model.blocks).toContainEqual(generatedWsoj);
  });

  it('keeps onward journeys for a rewritten public app URL', async () => {
    const request = {
      ...mockGetServerSidePropsContext,
      req: {
        headers: {},
        url: '/pidgin/watch/cvpde7nqj92o.app?renderer_env=test',
      } as GetServerSidePropsContext['req'],
      resolvedUrl: '/pidgin/articles/cvpde7nqj92o?renderer_env=test',
    } satisfies GetServerSidePropsContext;

    const result = await handleArticleRoute(request, {
      toggles: { clientSideOjs: { enabled: true } },
    });

    expect(result.props.pageData?.secondaryColumn?.topStories).toEqual(
      pageDataWithGeneratedWsoj.secondaryData.topStories,
    );
    expect(result.props.pageData?.mostRead).toEqual(
      pageDataWithGeneratedWsoj.secondaryData.mostRead,
    );
    expect(result.props.pageData?.content.model.blocks).toContainEqual(
      generatedWsoj,
    );
  });

  it.each([
    {
      resolvedUrl: '/pidgin/articles/cvpde7nqj92o.amp',
      publicUrl: '/pidgin/articles/cvpde7nqj92o.amp',
    },
    {
      resolvedUrl: '/pidgin/articles/cvpde7nqj92o?renderer_env=test',
      publicUrl: '/pidgin/watch/cvpde7nqj92o.amp?renderer_env=test',
    },
    {
      resolvedUrl: '/pidgin/articles/cvpde7nqj92o.lite',
      publicUrl: '/pidgin/articles/cvpde7nqj92o.lite',
    },
    {
      resolvedUrl: '/pidgin/articles/cvpde7nqj92o?renderer_env=test',
      publicUrl: '/pidgin/watch/cvpde7nqj92o.lite?renderer_env=test',
    },
  ])(
    'defers static journeys for $publicUrl when the toggle is enabled',
    async ({ resolvedUrl, publicUrl }) => {
      const request = {
        ...mockGetServerSidePropsContext,
        req: {
          headers: {},
          url: publicUrl,
        } as GetServerSidePropsContext['req'],
        resolvedUrl,
      };
      const result = await handleArticleRoute(request, {
        toggles: { clientSideOjs: { enabled: true } },
      });
      const { pageData } = result.props;

      expect(pageData?.secondaryColumn).toEqual(
        expect.objectContaining({
          topStories: null,
          features: null,
          latestMedia: null,
        }),
      );
      expect(pageData?.mostRead).toBeUndefined();
      expect(pageData?.content.model.blocks).toContainEqual(
        expect.objectContaining({
          type: 'wsoj',
          model: { type: 'recommendations', onwardJourney: 'mostRead' },
        }),
      );
    },
  );

  it('keeps server-rendered Lite journeys when the toggle is disabled', async () => {
    const request = {
      ...mockGetServerSidePropsContext,
      resolvedUrl: '/pidgin/articles/cvpde7nqj92o.lite',
    };
    const result = await handleArticleRoute(request, {
      toggles: { clientSideOjs: { enabled: false } },
    });

    expect(result.props.pageData?.secondaryColumn?.topStories).toEqual(
      pageDataWithGeneratedWsoj.secondaryData.topStories,
    );
    expect(result.props.pageData?.mostRead).toEqual(
      pageDataWithGeneratedWsoj.secondaryData.mostRead,
    );
    expect(result.props.pageData?.content.model.blocks).toContainEqual(
      generatedWsoj,
    );
  });

  it('keeps server-rendered AMP journeys when the toggle is disabled', async () => {
    const request = {
      ...mockGetServerSidePropsContext,
      resolvedUrl: '/pidgin/articles/cvpde7nqj92o.amp',
    };
    const result = await handleArticleRoute(request, {
      toggles: { clientSideOjs: { enabled: false } },
    });

    expect(result.props.pageData?.secondaryColumn?.topStories).toEqual(
      pageDataWithGeneratedWsoj.secondaryData.topStories,
    );
    expect(result.props.pageData?.mostRead).toEqual(
      pageDataWithGeneratedWsoj.secondaryData.mostRead,
    );
    expect(result.props.pageData?.content.model.blocks).toContainEqual(
      generatedWsoj,
    );
  });

  it.each(['amp', 'lite'])(
    'keeps server-rendered %s journeys for paths without an Optimo article ID',
    async extension => {
      const request = {
        ...mockGetServerSidePropsContext,
        resolvedUrl: `/pidgin/tori-12345678.${extension}`,
      };
      const result = await handleArticleRoute(request, {
        toggles: { clientSideOjs: { enabled: true } },
      });

      expect(result.props.pageData?.secondaryColumn?.topStories).toEqual(
        pageDataWithGeneratedWsoj.secondaryData.topStories,
      );
      expect(result.props.pageData?.mostRead).toEqual(
        pageDataWithGeneratedWsoj.secondaryData.mostRead,
      );
      expect(result.props.pageData?.content.model.blocks).toContainEqual(
        generatedWsoj,
      );
    },
  );

  it('handles legacy Most Read records without converting article WSOJs', async () => {
    jest.spyOn(getPageDataModule, 'default').mockResolvedValueOnce({
      data: {
        pageData: hausaArticleFixtureData.data,
        status: 200,
      },
    });

    const result = await handleArticleRoute(
      {
        ...mockGetServerSidePropsContext,
        resolvedUrl: '/hausa/articles/c2nr6xqmnewo',
        query: { service: 'hausa' },
      },
      { toggles: { clientSideOjs: { enabled: true } } },
    );

    expect(result.props.status).toBe(200);
    expect(result.props.pageData?.mostRead).toBeUndefined();
    expect(result.props.pageData?.content.model.blocks).toContainEqual(
      expect.objectContaining({
        type: 'wsoj',
        model: { type: 'recommendations' },
      }),
    );
  });

  it('keeps article-link WSOJs in the canonical response', async () => {
    const articleLinkWsoj = {
      ...generatedWsoj,
      model: {
        ...generatedWsoj.model,
        data: [
          {
            id: 'article-link',
            title: 'Article link',
            href: 'https://www.bbc.com/pidgin/articles/c9876543210o',
          },
        ],
      },
    };
    const articleLinkData = {
      ...pageDataWithGeneratedWsoj,
      article: {
        ...pageDataWithGeneratedWsoj.article,
        content: {
          ...pageDataWithGeneratedWsoj.article.content,
          model: {
            ...pageDataWithGeneratedWsoj.article.content.model,
            blocks: [
              ...pageDataWithGeneratedWsoj.article.content.model.blocks.slice(
                0,
                -1,
              ),
              articleLinkWsoj,
            ],
          },
        },
      },
    };

    jest.spyOn(getPageDataModule, 'default').mockResolvedValue({
      data: {
        pageData: articleLinkData,
        status: 200,
      },
    });

    const result = await handleArticleRoute(mockGetServerSidePropsContext, {
      toggles: { clientSideOjs: { enabled: true } },
    });
    const { pageData } = result.props;

    if (!pageData) throw new Error('Expected article page data');

    const wsojBlocks = pageData.content.model.blocks.filter(
      block => block.type === 'wsoj',
    );
    const wsojModel = wsojBlocks[wsojBlocks.length - 1]?.model;

    expect(wsojModel).toHaveProperty('data');
    expect(wsojModel).not.toHaveProperty('onwardJourney');
  });

  it('keeps empty WSOJs in the canonical response', async () => {
    const emptyWsojData = {
      ...pageDataWithGeneratedWsoj,
      article: {
        ...pageDataWithGeneratedWsoj.article,
        content: {
          ...pageDataWithGeneratedWsoj.article.content,
          model: {
            ...pageDataWithGeneratedWsoj.article.content.model,
            blocks: [
              ...pageDataWithGeneratedWsoj.article.content.model.blocks.slice(
                0,
                -1,
              ),
              {
                ...generatedWsoj,
                model: {
                  ...generatedWsoj.model,
                  data: [],
                },
              },
            ],
          },
        },
      },
    };

    jest.spyOn(getPageDataModule, 'default').mockResolvedValue({
      data: {
        pageData: emptyWsojData,
        status: 200,
      },
    });

    const result = await handleArticleRoute(mockGetServerSidePropsContext, {
      toggles: { clientSideOjs: { enabled: true } },
    });
    const { pageData } = result.props;

    if (!pageData) throw new Error('Expected article page data');

    const wsojBlocks = pageData.content.model.blocks.filter(
      block => block.type === 'wsoj',
    );
    const wsojModel = wsojBlocks[wsojBlocks.length - 1]?.model;

    expect(wsojModel).toHaveProperty('data', []);
    expect(wsojModel).not.toHaveProperty('onwardJourney');
  });

  it('returns expected props if shouldRender succeeds', async () => {
    jest.spyOn(Date, 'now').mockImplementation(() => 1234567890000);

    const result = await handleArticleRoute(mockGetServerSidePropsContext);

    expect(result.props).toMatchObject({
      status: 200,
      articleFreshnessReferenceTime: 1234567890000,
    });
  });

  it('uses the public watch path for canonical metadata after rewriting', async () => {
    const requestUrl = '/gujarati/watch/cr5el5kw591o';
    const resolvedUrl = '/gujarati/articles/cr5el5kw591o';
    const rewrittenRequest = {
      ...mockGetServerSidePropsContext,
      req: {
        headers: {},
        url: requestUrl,
      } as unknown as GetServerSidePropsContext['req'],
      resolvedUrl,
      query: { service: 'gujarati' },
    } satisfies GetServerSidePropsContext;

    const result = await handleArticleRoute(rewrittenRequest);

    expect(result.props.pathname).toEqual(requestUrl);
  });

  it('returns correct cache-control header if article is older than six hours', async () => {
    jest.spyOn(Date, 'now').mockImplementation(() => 2673964957894);

    await handleArticleRoute(mockGetServerSidePropsContext);

    expect(mockSetHeader).toHaveBeenCalledWith(
      'Cache-Control',
      expect.stringContaining('max-age=90'),
    );
  });

  it.each([200, 404])(
    'uses the public page path for data requests returning %s',
    async status => {
      jest.spyOn(shouldRender, 'default').mockReturnValue({
        hasRequestSucceeded: status === 200,
        status,
      });
      const resolvedUrl = '/pidgin/watch/cvpde7nqj92o?renderer_env=test';
      const result = await handleArticleRoute({
        ...mockGetServerSidePropsContext,
        req: Object.assign(new IncomingMessage(new Socket()), {
          cookies: {},
          url: '/_next/data/build/pidgin/watch/cvpde7nqj92o.json?renderer_env=test',
        }),
        resolvedUrl,
      });

      expect(result.props.pathname).toBe('/pidgin/watch/cvpde7nqj92o');
    },
  );

  it('returns correct cache-control header if article is not older than six hours', async () => {
    jest.spyOn(Date, 'now').mockImplementation(() => 1673964987894);

    await handleArticleRoute(mockGetServerSidePropsContext);

    expect(mockSetHeader).toHaveBeenCalledWith(
      'Cache-Control',
      expect.stringContaining('max-age=45'),
    );
  });

  it('returns error props if shouldRender fails - 500', async () => {
    jest.spyOn(shouldRender, 'default').mockReturnValue({
      hasRequestSucceeded: false,
      status: 500,
    });

    jest.spyOn(Date, 'now').mockImplementation(() => 1234567890000);

    const result = await handleArticleRoute(mockGetServerSidePropsContext);

    expect(result).toEqual({
      props: {
        status: 500,
        pageType: 'article',
        pathname: '/pidgin/articles/cvpde7nqj92o',
        service: 'pidgin',
        variant: null,
      },
    });
  });

  it('returns error props if shouldRender fails - 404', async () => {
    jest.spyOn(shouldRender, 'default').mockReturnValue({
      hasRequestSucceeded: false,
      status: 404,
    });

    jest.spyOn(Date, 'now').mockImplementation(() => 1234567890000);

    const result = await handleArticleRoute(mockGetServerSidePropsContext);

    expect(result).toEqual({
      props: {
        status: 404,
        pageType: 'article',
        pathname: '/pidgin/articles/cvpde7nqj92o',
        service: 'pidgin',
        variant: null,
      },
    });
  });

  it('uses x-bbc-edge-country header when x-country is not set', async () => {
    const mockCountryHeaderRequest = {
      ...mockGetServerSidePropsContext,
      req: {
        headers: {
          'x-bbc-edge-country': 'NG',
        },
      } as unknown as GetServerSidePropsContext['req'],
    };

    const result = await handleArticleRoute(mockCountryHeaderRequest);

    expect(result.props.country).toEqual('ng');
  });
});
