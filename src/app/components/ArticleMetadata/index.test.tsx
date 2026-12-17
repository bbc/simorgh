import { Helmet } from 'react-helmet';
import { renderToString } from 'react-dom/server';
import { ComponentProps } from 'react';
import {
  articleDataNews,
  articleDataPidginWithByline,
} from '#pages/ArticlePage/fixtureData';
import { Services } from '#app/models/types/global';
import { getAuthorTwitterHandle } from '#app/components/Byline/utilities';
import {
  render,
  waitFor,
  AllTheProviders,
} from '#app/components/react-testing-library-with-providers';
import ArticleMetadata from './index';

const getISOStringDate = (date: number) => new Date(date).toISOString();

const propsForNewsInternational = {
  articleId: articleDataNews.metadata.id,
  title: articleDataNews.promo.headlines.seoHeadline,
  author: 'https://www.facebook.com/bbcnews',
  firstPublished: getISOStringDate(articleDataNews.metadata.firstPublished),
  lastPublished: getISOStringDate(articleDataNews.metadata.lastPublished),
  section: articleDataNews.metadata.passport.genre,
  aboutTags: articleDataNews.metadata.tags.about,
  mentionsTags: articleDataNews.metadata.tags.mentions,
  lang: articleDataNews.metadata.passport.language,
  description: articleDataNews.promo.headlines.seoHeadline,
};

const propsForNewsInternationalWithByline = {
  ...propsForNewsInternational,
  twitterHandle: getAuthorTwitterHandle(
    articleDataPidginWithByline.content.model.blocks,
  ),
};

describe('Markdown alternate link', () => {
  beforeEach(() => {
    Helmet.canUseDOM = false;
  });

  afterEach(() => {
    Helmet.canUseDOM = true;
  });

  const renderMetadata = (options: ComponentProps<typeof AllTheProviders>) => {
    renderToString(
      <AllTheProviders {...options}>
        <ArticleMetadata {...propsForNewsInternational} />
      </AllTheProviders>,
    );
    return Helmet.renderStatic().link.toString();
  };

  it.each<[string, Services, string?]>([
    ['/russian/articles/c6wyzl2xdyz2o', 'russian'],
    ['/serbian/articles/c6294n8el2ro/lat', 'serbian'],
    [
      '/russian/watch/c6wyzl2xdyz2o',
      'russian',
      '/russian/articles/c6wyzl2xdyz2o',
    ],
    [
      '/russian/listen/c6wyzl2xdyz2o',
      'russian',
      '/russian/articles/c6wyzl2xdyz2o',
    ],
  ])(
    'advertises the Markdown version of %s in server-rendered metadata',
    (pathname, service, markdownPath = pathname) => {
      const links = renderMetadata({
        pathname,
        service,
        bbcOrigin: 'https://www.bbc.com',
        toggles: { renderMarkDown: { enabled: true } },
      });

      expect(links).toContain(
        `rel="alternate" type="text/markdown" href="https://www.bbc.com${markdownPath}.md"`,
      );
    },
  );

  it.each([
    ['disabled', { toggles: { renderMarkDown: { enabled: false } } }],
    ['missing', { toggles: {} }],
    ['AMP', { isAmp: true }],
    ['Lite', { isLite: true }],
    ['app', { isApp: true }],
  ])('does not advertise Markdown when %s', (_, options) => {
    const links = renderMetadata({
      toggles: { renderMarkDown: { enabled: true } },
      ...options,
    });

    expect(links).not.toContain('type="text/markdown"');
  });
});

it('should render the article tags', async () => {
  render(<ArticleMetadata {...propsForNewsInternational} />, {
    service: 'news',
  });

  const expected = [
    { content: 'Royal Wedding 2018', name: 'article:tag' },
    { content: 'Duchess of Sussex', name: 'article:tag' },
    { content: 'Queen Victoria', name: 'article:tag' },
    { content: 'https://www.facebook.com/bbcnews', name: 'article:author' },
    { content: '2018-01-01T13:00:00.000Z', name: 'article:modified_time' },
    { content: '2018-01-01T12:01:00.000Z', name: 'article:published_time' },
  ];

  await waitFor(() => {
    const actual = Array.from(
      document.querySelectorAll('head > meta[name^="article:"]'),
    ).map(tag => ({
      name: tag.getAttribute('name'),
      content: tag.getAttribute('content'),
    }));

    expect(actual).toEqual(expected);
  });
});

it('should render the article section meta tag if section provided', async () => {
  render(
    <ArticleMetadata
      {...propsForNewsInternational}
      section="Mock Article Section"
    />,
    { service: 'news' },
  );

  await waitFor(() => {
    expect(
      document
        .querySelector('head > meta[name="article:section"]')
        ?.getAttribute('content'),
    ).toEqual('Mock Article Section');
  });
});

it("should render the twitter creator meta tag with the author's handle if provided in the byline", async () => {
  render(<ArticleMetadata {...propsForNewsInternationalWithByline} />, {
    service: 'news',
  });

  await waitFor(() => {
    expect(
      document
        .querySelector('meta[name="twitter:creator"]')
        ?.getAttribute('content'),
    ).toEqual('@mary_harper');
  });
});

it('does not render metadata without an article ID', async () => {
  render(<ArticleMetadata {...propsForNewsInternational} articleId="" />);
  await waitFor(() => {
    expect(document.querySelector('meta[name="article:author"]')).toBeNull();
    expect(document.querySelector('meta[property="og:type"]')).toBeNull();
  });
});

it('omits empty timestamps and section while retaining the author', async () => {
  render(
    <ArticleMetadata
      {...propsForNewsInternational}
      firstPublished={false}
      lastPublished=""
      section=""
    />,
  );
  await waitFor(() => {
    expect(
      document.querySelector('meta[name="article:author"]'),
    ).toHaveAttribute('content', 'https://www.facebook.com/bbcnews');
    expect(
      document.querySelector('meta[name="article:modified_time"]'),
    ).toBeNull();
    expect(
      document.querySelector('meta[name="article:published_time"]'),
    ).toBeNull();
    expect(document.querySelector('meta[name="article:section"]')).toBeNull();
  });
});

it.each(['news', 'persian'] as const)(
  'uses the %s service for the branded image and preserves its alt text',
  async service => {
    const locator = 'c34e/live/example.jpg';
    const imageBaseUrl = process.env.SIMORGH_ICHEF_BASE_URL;
    process.env.SIMORGH_ICHEF_BASE_URL = 'https://ichef.test.bbci.co.uk';
    try {
      render(
        <ArticleMetadata
          {...propsForNewsInternational}
          imageLocator={locator}
          imageAltText="Image description"
        />,
        { service },
      );
      await waitFor(() => {
        expect(
          document.querySelector('meta[property="og:image"]'),
        ).toHaveAttribute(
          'content',
          `https://ichef.test.bbci.co.uk/news/1200/branded_${service}/${locator}`,
        );
        expect(
          document.querySelector('meta[property="og:image:alt"]'),
        ).toHaveAttribute('content', 'Image description');
      });
    } finally {
      if (imageBaseUrl === undefined) delete process.env.SIMORGH_ICHEF_BASE_URL;
      else process.env.SIMORGH_ICHEF_BASE_URL = imageBaseUrl;
    }
  },
);

it('uses the service default image and alt text when no locator is provided', async () => {
  render(<ArticleMetadata {...propsForNewsInternational} />, {
    service: 'persian',
  });
  await waitFor(() => {
    expect(document.querySelector('meta[property="og:image"]')).toHaveAttribute(
      'content',
      'https://static.files.bbci.co.uk/ws/simorgh-assets/public/persian/images/metadata/poster-1024x576.png',
    );
    expect(
      document.querySelector('meta[property="og:image:alt"]'),
    ).toHaveAttribute('content', 'BBC News فارسی');
  });
});

it('preserves SEO fields and omits the AMP link when no AMP page exists', async () => {
  render(
    <ArticleMetadata
      {...propsForNewsInternational}
      title="Article headline"
      description="Article description"
      lang="fa"
      hasAmpPage={false}
    />,
    { service: 'persian' },
  );
  await waitFor(() => {
    expect(document.documentElement).toHaveAttribute('lang', 'fa');
    expect(document.documentElement).toHaveAttribute('dir', 'rtl');
    expect(document.querySelector('meta[property="og:type"]')).toHaveAttribute(
      'content',
      'article',
    );
    expect(document.querySelector('meta[name="description"]')).toHaveAttribute(
      'content',
      'Article description',
    );
    expect(document.querySelector('meta[property="og:title"]')).toHaveAttribute(
      'content',
      'Article headline - BBC News فارسی',
    );
    expect(document.querySelector('link[rel="amphtml"]')).toBeNull();
  });
});
