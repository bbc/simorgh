import { ReactNode } from 'react';

import assocPath from 'ramda/src/assocPath';
import Helmet from 'react-helmet';

import { ARTICLE_PAGE } from '#app/routes/utils/pageTypes';
import { RequestContextProvider } from '#contexts/RequestContext';
import { ServiceContextProvider } from '../../contexts/ServiceContext';
import { Services } from '../../models/types/global';
import { render } from '../react-testing-library-with-providers';
import LinkedData from '.';

interface LinkedDataWithContext {
  children: ReactNode;
  service?: Services;
}

const getLinkedDataOutput = () => {
  const [output] = Helmet.peek().scriptTags.map(({ innerHTML }) =>
    JSON.parse(innerHTML),
  );

  return output;
};

const Context = ({ children, service }: LinkedDataWithContext) => (
  <ServiceContextProvider service={service || 'news'}>
    <RequestContextProvider
      bbcOrigin="https://www.test.bbc.com"
      id="c0000000000o"
      isAmp={false}
      isApp={false}
      pageType={ARTICLE_PAGE}
      pathname="/pathname"
      service="news"
      statusCode={200}
    >
      {children}
    </RequestContextProvider>
  </ServiceContextProvider>
);

describe('LinkedData', () => {
  const propsForArticle = {
    showAuthor: true,
    type: 'Article',
    seoTitle: 'Royal wedding 2018: Bouquet laid on tomb of unknown warrior',
    headline: 'Article Headline for SEO',
    datePublished: '2018-01-01T12:01:00.000Z',
    dateModified: '2018-01-01T13:00:00.000Z',
    about: [
      {
        '@type': 'Thing',
        name: 'Royal Wedding 2018',
        sameAs: ['http://dbpedia.org/resource/Queen_Victoria'],
      },
      { '@type': 'Person', name: 'Duchess of Sussex' },
    ],
    bylineLinkedData: undefined,
  };

  const propsForRadio = {
    type: 'RadioChannel',
    seoTitle: 'BBC News Radio',
  };

  const propsForHomepage = {
    type: 'WebPage',
    seoTitle: 'Home - BBC News',
  };

  const propsForPGL = {
    showAuthor: true,
    type: 'Article',
    seoTitle: 'PGL Headline for SEO',
    headline: 'PGL Headline for Magnificent Gallery',
    datePublished: '2018-01-01T12:01:00.000Z',
    dateModified: '2018-01-01T13:00:00.000Z',
    description: 'Some photos in a gallery',
    about: [
      {
        '@type': 'Thing',
        name: 'Tag 1',
        sameAs: ['http://dbpedia.org/resource/Queen_Victoria'],
      },
      { '@type': 'Person', name: 'A Person' },
    ],
  };

  const propsForOndemandRadio = {
    seoTitle: 'Ondemand Radio Headline',
    type: 'WebPage',
    entities: [
      {
        '@type': 'AudioObject',
        name: 'ماښامنۍ خپرونه',
        description: 'د بي بي سي ورلډ سروس څخه پروګرام کول',
        duration: 'PT29M30S',
        embedURL:
          'https://test.bbc.com/ws/av-embeds/media/korean/externalId/id/ko',
        thumbnailUrl:
          'https://ichef.bbci.co.uk/images/ic/1024x576/p063j1dv.jpg',
        uploadDate: '2020-04-23T15:30:00.000Z',
      },
    ],
  };

  const podcastEpisodePathname = '/gahuza/podcasts/p07yh8hb/p0k1qjp9';

  const seriesId = `https://www.test.bbc.com${podcastEpisodePathname}#series`;
  const episodeId = `https://www.test.bbc.com${podcastEpisodePathname}#episode`;
  const audioId = `https://www.test.bbc.com${podcastEpisodePathname}#audio`;

  const propsForPodcastEpisode = {
    type: 'WebPage',
    seoTitle: 'Episode Title - Brand - Gahuza',
    entities: [
      {
        '@type': 'PodcastSeries',
        '@id': seriesId,
        name: "Imvo n'imvano",
      },
      {
        '@type': 'PodcastEpisode',
        '@id': episodeId,
        name: 'Episode Title',
        description: 'Episode synopsis',
        datePublished: '2024-11-02T12:00:00.000Z',
        partOfSeries: { '@id': seriesId },
        associatedMedia: {
          '@type': 'AudioObject',
          '@id': audioId,
          name: 'Episode Title',
          description: 'Episode synopsis',
          duration: 'PT29M30S',
          thumbnailUrl: 'https://ichef.bbci.co.uk/...',
          uploadDate: '2024-11-02T12:00:00.000Z',
        },
      },
    ],
    mainEntityId: episodeId,
  };

  it('should correctly render linked data for podcast episode pages with PodcastEpisode schema', () => {
    render(
      <Context>
        <LinkedData {...propsForPodcastEpisode} />
      </Context>,
      {
        pathname: podcastEpisodePathname,
      },
    );

    const graph = getLinkedDataOutput()['@graph'];
    const findByType = (type: string) =>
      graph.find((item: Record<string, unknown>) => item['@type'] === type);

    expect(findByType('PodcastSeries')).toMatchObject({
      '@id': seriesId,
      name: "Imvo n'imvano",
    });

    const podcastEpisode = findByType('PodcastEpisode');

    expect(podcastEpisode).toMatchObject({
      '@id': episodeId,
      name: 'Episode Title',
      partOfSeries: { '@id': seriesId },
    });
    expect(podcastEpisode.associatedMedia).toMatchObject({
      '@type': 'AudioObject',
      '@id': audioId,
      name: 'Episode Title',
      duration: 'PT29M30S',
    });
  });

  describe('SpeakableSpecification schema', () => {
    const baseProps = {
      type: 'WebPage',
      seoTitle: 'Hindi Most Read Title',
      datePublished: '2024-01-01T12:00:00.000Z',
      dateModified: '2024-01-01T13:00:00.000Z',
    };

    it('includes SpeakableSpecification for Hindi service with title only', () => {
      render(
        <Context service="hindi">
          <LinkedData {...baseProps} />
        </Context>,
      );
      const output = getLinkedDataOutput();
      const speakable = output['@graph'].find(
        (item: Record<string, unknown>) => item.speakable,
      );
      expect(speakable).toBeTruthy();
      expect(speakable.speakable).toEqual([
        { '@type': 'SpeakableSpecification', xpath: ['/html/head/title'] },
      ]);
    });

    it('does not include SpeakableSpecification for non-enabled service', () => {
      render(
        <Context service="news">
          <LinkedData {...baseProps} />
        </Context>,
      );
      const output = getLinkedDataOutput();
      const speakable = output['@graph'].find(
        (item: Record<string, unknown>) => item.speakable,
      );
      expect(speakable).toBeUndefined();
    });
  });

  it('should correctly render linked data for Ondemand Radio page', () => {
    render(
      <Context>
        <LinkedData {...propsForOndemandRadio} />
      </Context>,
    );

    const graph = getLinkedDataOutput()['@graph'];
    const findByType = (type: string) =>
      graph.find((item: Record<string, unknown>) => item['@type'] === type);

    expect(findByType('WebPage')).toBeTruthy();
    expect(findByType('AudioObject')).toMatchObject({
      name: 'ماښامنۍ خپرونه',
      duration: 'PT29M30S',
      embedURL:
        'https://test.bbc.com/ws/av-embeds/media/korean/externalId/id/ko',
    });
  });

  it('should correctly render linked data for Photo Gallery page', () => {
    render(
      <Context>
        <LinkedData {...propsForPGL} />
      </Context>,
    );

    const [article] = getLinkedDataOutput()['@graph'];

    expect(article).toMatchObject({
      '@type': 'Article',
      headline: 'PGL Headline for Magnificent Gallery',
      description: 'Some photos in a gallery',
      mainEntityOfPage: { name: 'PGL Headline for SEO' },
    });
  });

  it('should correctly render linked data for articles', () => {
    render(
      <Context>
        <LinkedData {...propsForArticle} />
      </Context>,
    );

    const [article] = getLinkedDataOutput()['@graph'];

    expect(article).toMatchObject({
      '@type': 'Article',
      headline: 'Article Headline for SEO',
      author: { '@type': 'NewsMediaOrganization', name: 'BBC News' },
      publisher: { name: 'BBC News' },
    });
  });

  it('should correctly render linked data for articles with byline', () => {
    const articleWithByline = assocPath(
      ['bylineLinkedData'],
      [
        {
          authorName: 'John',
          jobRole: 'Journalist',
          twitterText: 'BBC News',
          twitterLink: 'https://twitter.com/BBCNews',
          authorImage:
            'https://ichef.bbci.co.uk/images/ic/1024x576/p063j1dv.jpg',
          location: 'London',
          authorTopicUrl: 'https://www.bbc.co.uk/news/topics/cg2gmrxlde0t',
        },
      ],
      propsForArticle,
    );

    render(
      <Context>
        <LinkedData {...articleWithByline} />
      </Context>,
    );

    const [article] = getLinkedDataOutput()['@graph'];

    expect(article).toMatchObject({
      '@type': 'Article',
      author: {
        '@type': 'Person',
        name: 'John',
        image: 'https://ichef.bbci.co.uk/images/ic/1024x576/p063j1dv.jpg',
        sameAs: [
          'https://www.bbc.co.uk/news/topics/cg2gmrxlde0t',
          'https://twitter.com/BBCNews',
        ],
      },
      locationCreated: { '@place': 'London' },
    });
  });

  it('should correctly render linked data for radio pages', () => {
    render(
      <Context>
        <LinkedData {...propsForRadio} />
      </Context>,
    );

    const [radioChannel] = getLinkedDataOutput()['@graph'];

    expect(radioChannel).toMatchObject({
      '@type': 'RadioChannel',
      mainEntityOfPage: { name: 'BBC News Radio' },
    });
  });

  it('should correctly render linked data for home pages', () => {
    render(
      <Context>
        <LinkedData {...propsForHomepage} />
      </Context>,
    );

    const [webPage] = getLinkedDataOutput()['@graph'];

    expect(webPage).toMatchObject({
      '@type': 'WebPage',
      mainEntityOfPage: { name: 'Home - BBC News' },
    });
  });

  it('should correctly render linked data for article pages for service with no trust project markup', () => {
    render(
      <Context service="scotland">
        <LinkedData {...propsForArticle} />
      </Context>,
    );

    const [article] = getLinkedDataOutput()['@graph'];

    expect(article.publisher).toMatchObject({
      '@type': 'Organization',
      name: 'BBC',
    });
    expect(article.publisher.publishingPrinciples).toBeUndefined();
  });

  it('should correctly render publisherLogo for news', () => {
    render(
      <Context>
        <LinkedData {...propsForArticle} />
      </Context>,
    );

    const [article] = getLinkedDataOutput()['@graph'];

    expect(article.publisher).toMatchObject({
      '@type': 'NewsMediaOrganization',
      name: 'BBC News',
      logo: {
        url: 'https://static.files.bbci.co.uk/ws/simorgh-assets/public/news/images/metadata/publisher-nx16.png',
      },
    });
  });

  it('should correctly render publisherLogo for sport', () => {
    render(
      <Context service="sport">
        <LinkedData {...propsForArticle} />
      </Context>,
    );

    const [article] = getLinkedDataOutput()['@graph'];

    expect(article.publisher).toMatchObject({
      name: 'BBC',
      logo: {
        url: 'https://static.files.bbci.co.uk/ws/simorgh-assets/public/sport/images/metadata/publisher-nx16.png',
      },
    });
  });

  it('should correctly render publisherLogo for non-news services', () => {
    render(
      <Context service="mundo">
        <LinkedData {...propsForArticle} />
      </Context>,
    );

    const [article] = getLinkedDataOutput()['@graph'];

    expect(article.publisher).toMatchObject({
      '@type': 'NewsMediaOrganization',
      name: 'BBC News Mundo',
      logo: {
        url: 'https://static.files.bbci.co.uk/ws/simorgh-assets/public/mundo/images/metadata/poster-1024x576.png',
      },
    });
  });

  describe('showAuthor', () => {
    const articleProps = assocPath(['showAuthor'], false, propsForArticle);

    it('should exclude author from article when false', () => {
      render(
        <Context>
          <LinkedData {...articleProps} />
        </Context>,
      );

      const [article] = getLinkedDataOutput()['@graph'];

      expect(article).toMatchObject({
        '@type': 'Article',
        headline: 'Article Headline for SEO',
        publisher: { name: 'BBC News' },
      });
      expect(article.author).toBeUndefined();
    });
  });

  describe('bylineLinkedData', () => {
    const bylineLinkedData = [
      {
        authorName: 'John',
        jobRole: 'Journalist',
        twitterText: 'BBC News',
        twitterLink: 'https://twitter.com/BBCNews',
        authorImage: 'https://ichef.bbci.co.uk/images/ic/1024x576/p063j1dv.jpg',
        location: 'London',
        authorTopicUrl: 'https://www.bbc.co.uk/news/topics/cg2gmrxlde0t',
      },
    ];

    const articleProps = assocPath(
      ['bylineLinkedData'],
      bylineLinkedData,
      propsForArticle,
    );

    it('should change author contents and locationCreated when byline is present', () => {
      render(
        <Context>
          <LinkedData {...articleProps} />
        </Context>,
      );

      const [article] = getLinkedDataOutput()['@graph'];

      expect(article.author).toMatchObject({
        '@type': 'Person',
        name: 'John',
        image: 'https://ichef.bbci.co.uk/images/ic/1024x576/p063j1dv.jpg',
        sameAs: [
          'https://www.bbc.co.uk/news/topics/cg2gmrxlde0t',
          'https://twitter.com/BBCNews',
        ],
      });
      expect(article.locationCreated).toEqual({ '@place': 'London' });
    });
  });
});
