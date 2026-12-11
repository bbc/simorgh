/* eslint-disable no-template-curly-in-string */
import { PageTypes } from '#app/models/types/global';
import { articleDataNews } from '#pages/ArticlePage/fixtureData';
import styUkrainianAssetData from '#data/ukrainian/cpsAssets/news-53561143.json';
import styUkrainianInRussianAssetData from '#data/ukrainian/cpsAssets/features-russian-53477115.json';
import styAssetData from './fixtures/storyPage.json';
import pglAssetData from './fixtures/photoGalleryPage.json';
import mapAssetData from './fixtures/mediaAssetPage.json';
import { render } from '../react-testing-library-with-providers';
import {
  ARTICLE_PAGE,
  MEDIA_ASSET_PAGE,
  PHOTO_GALLERY_PAGE,
  STORY_PAGE,
  CORRESPONDENT_STORY_PAGE,
  MEDIA_ARTICLE_PAGE,
} from '../../routes/utils/pageTypes';
import ATIAnalytics from '.';
import * as amp from './amp';
import * as canonical from './canonical';

jest.mock('./amp', () => ({
  __esModule: true,
  ...jest.requireActual('./amp'),
}));

jest.mock('./canonical', () => ({
  __esModule: true,
  ...jest.requireActual('./canonical'),
}));

const defaultRenderProps = {
  bbcOrigin: 'https://www.test.bbc.co.uk',
  id: 'c0000000000o',
  isApp: false,
  statusCode: 200,
  pathname: '/pathname',
};

describe('ATI Analytics Container', () => {
  beforeEach(() => {
    process.env.SIMORGH_APP_ENV = 'test';

    jest
      .spyOn(window.location, 'href', 'get')
      .mockImplementation(() => 'http://localhost/');
  });

  afterEach(() => {
    delete process.env.SIMORGH_APP_ENV;

    jest.clearAllMocks();
  });

  describe('pageType article', () => {
    it('should call CanonicalATIAnalytics when platform is canonical', () => {
      const mockCanonical = jest.fn().mockReturnValue('canonical-return-value');
      // @ts-expect-error - we need to mock these functions to ensure tests are deterministic
      canonical.default = mockCanonical;

      const {
        metadata: { atiAnalytics, type },
      } = articleDataNews;

      render(<ATIAnalytics />, {
        ...defaultRenderProps,
        pageMetadata: { atiAnalytics, type },
        isAmp: false,
        pageData: articleDataNews,
        pageType: ARTICLE_PAGE,
        service: 'news',
        isUK: true,
      });

      const { reverbParams } = mockCanonical.mock.calls[0][0];

      expect(reverbParams).toEqual({
        params: {
          env: 'test',
          page: {
            contentId: 'urn:bbc:optimo:c0000000001o',
            contentType: 'article',
            destination: 'NEWS_PS_TEST',
            name: 'news.articles.c0000000001o.page',
            producer: 'NEWS',
            additionalProperties: {
              app_name: 'news',
              app_type: 'responsive',
              content_language: 'en-gb',
              experience_presentation: 'stale',
              product_platform: null,
              referrer_url: null,
              x5: 'http%3A%2F%2Flocalhost%2F',
              x8: 'simorgh',
              x9: 'Article%20Headline%20for%20SEO',
              x10: null,
              x11: '2018-01-01T12:01:00.000Z',
              x12: '2018-01-01T14:00:00.000Z',
              x13: 'Royal+Wedding+2018~Duchess+of+Sussex',
              x14: '2351f2b2-ce36-4f44-996d-c3c4f7f90eaa~803eaeb9-c0c3-4f1b-9a66-90efac3df2dc',
              x16: '',
              x17: 'Royal+Wedding+2018~Duchess+of+Sussex',
              x18: false,
            },
          },
          user: {
            isPersonalisationOn: false,
            isSignedIn: false,
            hashedId: null,
          },
        },
        eventDetails: {
          eventName: 'pageView',
        },
      });
    });

    it('should call AmpATIAnalytics when platform is Amp', () => {
      const mockAmp = jest.fn().mockReturnValue('amp-return-value');

      // @ts-expect-error - we need to mock these functions to ensure tests are deterministic
      amp.default = mockAmp;

      const {
        metadata: { atiAnalytics, type },
      } = articleDataNews;

      render(<ATIAnalytics />, {
        ...defaultRenderProps,
        pageMetadata: { atiAnalytics, type },
        isAmp: true,
        pageData: articleDataNews,
        pageType: ARTICLE_PAGE,
        service: 'news',
      });

      const { reverbParams } = mockAmp.mock.calls[0][0];

      expect(reverbParams.params.page).toEqual({
        contentId: 'urn:bbc:optimo:c0000000001o',
        contentType: 'article',
        destination: 'NEWS_PS_TEST',
        name: 'news.articles.c0000000001o.page',
        producer: 'NEWS',
        additionalProperties: {
          app_name: 'news',
          app_type: 'amp',
          content_language: 'en-gb',
          experience_presentation: 'stale',
          product_platform: null,
          referrer_url: '${documentReferrer}',
          x5: '${sourceUrl}',
          x8: 'simorgh',
          x9: 'Article%20Headline%20for%20SEO',
          x10: null,
          x11: '2018-01-01T12:01:00.000Z',
          x12: '2018-01-01T14:00:00.000Z',
          x13: 'Royal+Wedding+2018~Duchess+of+Sussex',
          x14: '2351f2b2-ce36-4f44-996d-c3c4f7f90eaa~803eaeb9-c0c3-4f1b-9a66-90efac3df2dc',
          x16: '',
          x17: 'Royal+Wedding+2018~Duchess+of+Sussex',
          x18: false,
        },
      });
    });
  });

  describe('pageType media article', () => {
    it('should call CanonicalATIAnalytics when platform is canonical', () => {
      const mockCanonical = jest.fn().mockReturnValue('canonical-return-value');
      // @ts-expect-error - we need to mock these functions to ensure tests are deterministic
      canonical.default = mockCanonical;

      const mediaArticleDataNews = {
        ...articleDataNews,
        metadata: {
          ...articleDataNews.metadata,
          atiAnalytics: {
            ...articleDataNews.metadata.atiAnalytics,
            contentType: 'article-sfv',
          },
          consumableAsSFV: true,
        },
      };

      render(<ATIAnalytics />, {
        ...defaultRenderProps,
        pageMetadata: {
          atiAnalytics: mediaArticleDataNews.metadata.atiAnalytics,
          type: mediaArticleDataNews.metadata.type,
        },
        isAmp: false,
        pageData: mediaArticleDataNews,
        pageType: MEDIA_ARTICLE_PAGE,
        service: 'news',
        isUK: true,
      });

      const { reverbParams } = mockCanonical.mock.calls[0][0];

      expect(reverbParams).toEqual({
        params: {
          env: 'test',
          page: {
            contentId: 'urn:bbc:optimo:c0000000001o',
            contentType: 'article-sfv',
            destination: 'NEWS_PS_TEST',
            name: 'news.articles.c0000000001o.page',
            producer: 'NEWS',
            additionalProperties: {
              app_name: 'news',
              app_type: 'responsive',
              content_language: 'en-gb',
              product_platform: null,
              referrer_url: null,
              x5: 'http%3A%2F%2Flocalhost%2F',
              x8: 'simorgh',
              x9: 'Article%20Headline%20for%20SEO',
              x10: null,
              x11: '2018-01-01T12:01:00.000Z',
              x12: '2018-01-01T14:00:00.000Z',
              x13: 'Royal+Wedding+2018~Duchess+of+Sussex',
              x14: '2351f2b2-ce36-4f44-996d-c3c4f7f90eaa~803eaeb9-c0c3-4f1b-9a66-90efac3df2dc',
              x16: '',
              x17: 'Royal+Wedding+2018~Duchess+of+Sussex',
              x18: false,
            },
          },
          user: {
            isSignedIn: false,
            hashedId: null,
            isPersonalisationOn: false,
          },
        },
        eventDetails: { eventName: 'pageView' },
      });
    });

    it('should call AmpATIAnalytics when platform is Amp', () => {
      const mockAmp = jest.fn().mockReturnValue('amp-return-value');

      // @ts-expect-error - we need to mock these functions to ensure tests are deterministic
      amp.default = mockAmp;

      const mediaArticleDataNews = {
        ...articleDataNews,
        metadata: {
          ...articleDataNews.metadata,
          atiAnalytics: {
            ...articleDataNews.metadata.atiAnalytics,
            contentType: 'article-sfv',
          },
          consumableAsSFV: true,
        },
      };

      render(<ATIAnalytics />, {
        ...defaultRenderProps,
        pageMetadata: {
          atiAnalytics: mediaArticleDataNews.metadata.atiAnalytics,
          type: mediaArticleDataNews.metadata.type,
        },
        isAmp: true,
        pageData: mediaArticleDataNews,
        pageType: MEDIA_ARTICLE_PAGE,
        service: 'news',
      });

      const { reverbParams } = mockAmp.mock.calls[0][0];

      expect(reverbParams.params.page).toEqual({
        contentId: 'urn:bbc:optimo:c0000000001o',
        contentType: 'article-sfv',
        destination: 'NEWS_PS_TEST',
        name: 'news.articles.c0000000001o.page',
        producer: 'NEWS',
        additionalProperties: {
          app_name: 'news',
          app_type: 'amp',
          content_language: 'en-gb',
          product_platform: null,
          referrer_url: '${documentReferrer}',
          x5: '${sourceUrl}',
          x8: 'simorgh',
          x9: 'Article%20Headline%20for%20SEO',
          x10: null,
          x11: '2018-01-01T12:01:00.000Z',
          x12: '2018-01-01T14:00:00.000Z',
          x13: 'Royal+Wedding+2018~Duchess+of+Sussex',
          x14: '2351f2b2-ce36-4f44-996d-c3c4f7f90eaa~803eaeb9-c0c3-4f1b-9a66-90efac3df2dc',
          x16: '',
          x17: 'Royal+Wedding+2018~Duchess+of+Sussex',
          x18: false,
          item_duration: undefined,
        },
      });
    });
  });

  describe('pageType=MAP', () => {
    it('should call AmpATIAnalytics when platform is amp', () => {
      const mockAmp = jest.fn().mockReturnValue('amp-return-value');

      // @ts-expect-error - we need to mock these functions to ensure tests are deterministic
      amp.default = mockAmp;

      const {
        metadata: { atiAnalytics, type },
      } = mapAssetData;

      render(<ATIAnalytics />, {
        ...defaultRenderProps,
        pageMetadata: { atiAnalytics, type: type as PageTypes },
        isAmp: true,
        pageData: mapAssetData,
        pageType: MEDIA_ASSET_PAGE,
        service: 'pidgin',
      });

      const { reverbParams } = mockAmp.mock.calls[0][0];

      expect(reverbParams.params.page).toEqual({
        contentId:
          'urn:bbc:cps:curie:asset:5679389a-3ea6-0b40-9de4-f4d33d6bcd9f',
        contentType: 'article-media-asset',
        destination: 'WS_NEWS_LANGUAGES_TEST',
        name: 'pidgin.media_asset.23248703.page',
        producer: 'PIDGIN',
        additionalProperties: {
          app_name: 'news-pidgin',
          app_type: 'amp',
          content_language: 'pcm',
          product_platform: null,
          referrer_url: '${documentReferrer}',
          x5: '${sourceUrl}',
          x8: 'simorgh',
          x9: 'Simorgh:%20Media%20Pod%20Build%20First%20CPS%20Media%20Asset%20Page%20in%20Simorgh%20&%20<%20>%20-%20BBC%20News%20Pidgin',
          x11: '2019-09-13T15:31:44.000Z',
          x12: '2020-06-10T14:24:07.000Z',
          x13: null,
          x14: null,
          x16: 'Inspire me~Give me perspective~Keep me on trend',
          x17: 'Opinion',
          x18: false,
        },
      });
    });
  });

  describe('pageType=PGL', () => {
    it('should call CanonicalATIAnalytics when platform is canonical', () => {
      const mockCanonical = jest.fn().mockReturnValue('canonical-return-value');
      // @ts-expect-error - we need to mock these functions to ensure tests are deterministic
      canonical.default = mockCanonical;

      const {
        metadata: { atiAnalytics, type },
      } = pglAssetData;

      render(<ATIAnalytics />, {
        ...defaultRenderProps,
        pageMetadata: { atiAnalytics, type: type as PageTypes },
        isAmp: false,
        pageData: pglAssetData,
        pageType: PHOTO_GALLERY_PAGE,
        service: 'azeri',
      });

      const { reverbParams } = mockCanonical.mock.calls[0][0];

      expect(reverbParams).toEqual({
        params: {
          env: 'test',
          page: {
            contentId:
              'urn:bbc:cps:curie:asset:38229308-a0fb-654a-a274-19bec0414560',
            contentType: 'article-photo-gallery',
            destination: 'WS_NEWS_LANGUAGES_TEST',
            name: 'azerbaijan::azeri.azerbaijan.photo_gallery.44208474.page',
            producer: 'AZERI',
            additionalProperties: {
              app_name: 'news-azeri',
              app_type: 'responsive',
              content_language: 'az',
              product_platform: null,
              referrer_url: null,
              x5: 'http%3A%2F%2Flocalhost%2F',
              x8: 'simorgh',
              x9: 'Azərbaycan%20Xalq%20Cümhuriyyəti%20-%20Fotolarda%20-%20BBC%20News%20Azərbaycanca',
              x11: '2018-05-27T08:34:15.000Z',
              x12: '2018-05-27T08:34:15.000Z',
              x13: 'History~Azerbaijan~Society~Culture~Politics~Human+rights~Azerbaijan+Democratic+Republic+100th+anniversary~Caucasus~Law+and+order',
              x14: '03eb3674-6190-4cd7-8104-1a00991d67a3~0f8e45e2-6499-44b1-be1f-1a3dd81e8af7~5307a8d9-f620-40f5-92d4-f99c919a6ffa~6a73afa3-ea6b-45c1-80bb-49060b99f864~75612fa6-147c-4a43-97fa-fcf70d9cced3~8b04c2e8-5409-4e7d-9877-3ccaf04727af~9e6f8e15-894a-45cb-9db9-d8881e8e6ae2~a86bc15e-ccd0-4ea9-9903-df3d4575a176~d94f45db-bb47-4e7b-b1a2-5bc3e6afd0aa',
              x16: '',
              x17: 'News',
              x18: false,
            },
          },
          user: {
            isSignedIn: false,
            hashedId: null,
            isPersonalisationOn: false,
          },
        },
        eventDetails: { eventName: 'pageView' },
      });
    });

    it('should call AmpATIAnalytics when platform is Amp', () => {
      const mockAmp = jest.fn().mockReturnValue('amp-return-value');

      // @ts-expect-error - we need to mock these functions to ensure tests are deterministic
      amp.default = mockAmp;

      const {
        metadata: { atiAnalytics, type },
      } = pglAssetData;

      render(<ATIAnalytics />, {
        ...defaultRenderProps,
        pageMetadata: { atiAnalytics, type: type as PageTypes },
        isAmp: true,
        pageData: pglAssetData,
        pageType: PHOTO_GALLERY_PAGE,
        service: 'azeri',
      });

      const { reverbParams } = mockAmp.mock.calls[0][0];

      expect(reverbParams.params.page).toEqual({
        contentId:
          'urn:bbc:cps:curie:asset:38229308-a0fb-654a-a274-19bec0414560',
        contentType: 'article-photo-gallery',
        destination: 'WS_NEWS_LANGUAGES_TEST',
        name: 'azerbaijan::azeri.azerbaijan.photo_gallery.44208474.page',
        producer: 'AZERI',
        additionalProperties: {
          app_name: 'news-azeri',
          app_type: 'amp',
          content_language: 'az',
          product_platform: null,
          referrer_url: '${documentReferrer}',
          x5: '${sourceUrl}',
          x8: 'simorgh',
          x9: 'Azərbaycan%20Xalq%20Cümhuriyyəti%20-%20Fotolarda%20-%20BBC%20News%20Azərbaycanca',
          x11: '2018-05-27T08:34:15.000Z',
          x12: '2018-05-27T08:34:15.000Z',
          x13: 'History~Azerbaijan~Society~Culture~Politics~Human+rights~Azerbaijan+Democratic+Republic+100th+anniversary~Caucasus~Law+and+order',
          x14: '03eb3674-6190-4cd7-8104-1a00991d67a3~0f8e45e2-6499-44b1-be1f-1a3dd81e8af7~5307a8d9-f620-40f5-92d4-f99c919a6ffa~6a73afa3-ea6b-45c1-80bb-49060b99f864~75612fa6-147c-4a43-97fa-fcf70d9cced3~8b04c2e8-5409-4e7d-9877-3ccaf04727af~9e6f8e15-894a-45cb-9db9-d8881e8e6ae2~a86bc15e-ccd0-4ea9-9903-df3d4575a176~d94f45db-bb47-4e7b-b1a2-5bc3e6afd0aa',
          x16: '',
          x17: 'News',
          x18: false,
        },
      });
    });
  });

  describe('pageType=STY', () => {
    it('should call CanonicalATIAnalytics when platform is canonical', () => {
      const mockCanonical = jest.fn().mockReturnValue('canonical-return-value');
      // @ts-expect-error - we need to mock these functions to ensure tests are deterministic
      canonical.default = mockCanonical;

      const {
        metadata: { atiAnalytics, type },
      } = styAssetData;

      render(<ATIAnalytics />, {
        ...defaultRenderProps,
        pageMetadata: { atiAnalytics, type: type as PageTypes },
        isAmp: false,
        pageData: styAssetData,
        pageType: STORY_PAGE,
        service: 'mundo',
      });

      const { reverbParams } = mockCanonical.mock.calls[0][0];

      expect(reverbParams).toEqual({
        params: {
          env: 'test',
          page: {
            contentId:
              'urn:bbc:cps:curie:asset:f776ad93-e486-b14a-b5ea-55955dd0644f',
            contentType: 'article',
            destination: 'WS_NEWS_LANGUAGES_TEST',
            name: 'mundo.story.23263889.page',
            producer: 'MUNDO',
            additionalProperties: {
              app_name: 'news-mundo',
              app_type: 'responsive',
              content_language: 'es',
              experience_presentation: 'stale',
              product_platform: null,
              referrer_url: null,
              x5: 'http%3A%2F%2Flocalhost%2F',
              x8: 'simorgh',
              x9: 'WS%20STY%20TEST%20-%20Full%20Headline%20-%20BBC%20News%20Mundo',
              x11: '2020-02-03T15:58:27.000Z',
              x12: '2020-05-06T11:02:07.000Z',
              x13: 'Life~Fake+news',
              x14: '0239ab33-1cfc-4f5d-babb-a8159711af3e~e7539dc8-5cfb-413a-b4fe-0ad77bc665aa',
              x16: 'Amuse me',
              x17: 'News',
              x18: false,
            },
          },
          user: {
            isSignedIn: false,
            hashedId: null,
            isPersonalisationOn: false,
          },
        },
        eventDetails: { eventName: 'pageView' },
      });
    });

    it('should call AmpATIAnalytics when platform is Amp', () => {
      const mockAmp = jest.fn().mockReturnValue('amp-return-value');
      // @ts-expect-error - we need to mock these functions to ensure tests are deterministic
      amp.default = mockAmp;

      const {
        metadata: { atiAnalytics, type },
      } = styAssetData;

      render(<ATIAnalytics />, {
        ...defaultRenderProps,
        pageMetadata: { atiAnalytics, type: type as PageTypes },
        isAmp: true,
        pageData: styAssetData,
        pageType: STORY_PAGE,
        service: 'mundo',
      });

      const { reverbParams } = mockAmp.mock.calls[0][0];

      expect(reverbParams.params.page).toEqual({
        contentId:
          'urn:bbc:cps:curie:asset:f776ad93-e486-b14a-b5ea-55955dd0644f',
        contentType: 'article',
        destination: 'WS_NEWS_LANGUAGES_TEST',
        name: 'mundo.story.23263889.page',
        producer: 'MUNDO',
        additionalProperties: {
          app_name: 'news-mundo',
          app_type: 'amp',
          content_language: 'es',
          experience_presentation: 'stale',
          product_platform: null,
          referrer_url: '${documentReferrer}',
          x5: '${sourceUrl}',
          x8: 'simorgh',
          x9: 'WS%20STY%20TEST%20-%20Full%20Headline%20-%20BBC%20News%20Mundo',
          x11: '2020-02-03T15:58:27.000Z',
          x12: '2020-05-06T11:02:07.000Z',
          x13: 'Life~Fake+news',
          x14: '0239ab33-1cfc-4f5d-babb-a8159711af3e~e7539dc8-5cfb-413a-b4fe-0ad77bc665aa',
          x16: 'Amuse me',
          x17: 'News',
          x18: false,
        },
      });
    });

    it('should call AmpATIAnalytics when platform is Amp and pageType is CSP', () => {
      const mockAmp = jest.fn().mockReturnValue('amp-return-value');
      // @ts-expect-error - we need to mock these functions to ensure tests are deterministic
      amp.default = mockAmp;

      const {
        metadata: { atiAnalytics, type },
      } = styAssetData;

      const pageMetadata = {
        atiAnalytics: {
          ...atiAnalytics,
          contentType: 'article-correspondent',
        },
        type,
      };

      render(<ATIAnalytics />, {
        ...defaultRenderProps,
        pageMetadata: { ...pageMetadata, type: pageMetadata.type as PageTypes },
        isAmp: true,
        pageData: styAssetData,
        pageType: CORRESPONDENT_STORY_PAGE,
        service: 'mundo',
      });

      const { reverbParams } = mockAmp.mock.calls[0][0];

      expect(reverbParams.params.page).toEqual({
        contentId:
          'urn:bbc:cps:curie:asset:f776ad93-e486-b14a-b5ea-55955dd0644f',
        contentType: 'article-correspondent',
        destination: 'WS_NEWS_LANGUAGES_TEST',
        name: 'mundo.story.23263889.page',
        producer: 'MUNDO',
        additionalProperties: {
          app_name: 'news-mundo',
          app_type: 'amp',
          content_language: 'es',
          product_platform: null,
          referrer_url: '${documentReferrer}',
          x5: '${sourceUrl}',
          x8: 'simorgh',
          x9: 'WS%20STY%20TEST%20-%20Full%20Headline%20-%20BBC%20News%20Mundo',
          x11: '2020-02-03T15:58:27.000Z',
          x12: '2020-05-06T11:02:07.000Z',
          x13: 'Life~Fake+news',
          x14: '0239ab33-1cfc-4f5d-babb-a8159711af3e~e7539dc8-5cfb-413a-b4fe-0ad77bc665aa',
          x16: 'Amuse me',
          x17: 'News',
          x18: false,
        },
      });
    });

    it('should return the correct language param when service is Ukrainian and pageData language is Ukrainian on canonical', () => {
      const mockCanonical = jest.fn().mockReturnValue('canonical-return-value');
      // @ts-expect-error - we need to mock these functions to ensure tests are deterministic
      canonical.default = mockCanonical;

      const {
        metadata: { atiAnalytics, type },
      } = styUkrainianAssetData;

      render(<ATIAnalytics />, {
        ...defaultRenderProps,
        pageMetadata: { atiAnalytics, type: type as PageTypes },
        isAmp: false,
        pageData: styUkrainianAssetData,
        pageType: STORY_PAGE,
        service: 'ukrainian',
      });

      const { reverbParams } = mockCanonical.mock.calls[0][0];

      expect(reverbParams).toEqual({
        params: {
          env: 'test',
          page: {
            contentId:
              'urn:bbc:cps:curie:asset:9e539daf-1d79-4630-900c-7db33c4bf1ac',
            contentType: 'article',
            destination: 'WS_NEWS_LANGUAGES_TEST',
            name: 'news::ukrainian.news.story.53561143.page',
            producer: 'UKRAINIAN',
            additionalProperties: {
              app_name: 'news-ukrainian',
              app_type: 'responsive',
              content_language: 'uk',
              experience_presentation: 'stale',
              product_platform: null,
              referrer_url: null,
              x5: 'http%3A%2F%2Flocalhost%2F',
              x8: 'simorgh',
              x9: 'Виробництво%20героїну%20зросло%20завдяки%20сонячним%20батареям.%20Погляд%20з%20Британії%20-%20BBC%20News%20Україна',
              x11: '2020-07-28T13:25:13.000Z',
              x12: '2020-07-28T13:25:13.000Z',
              x13: 'Afghanistan~Drug+use~Drugs+trade~Ukraine',
              x14: '1a5696c5-07d0-4a08-8b54-41ad5cd534b6~37cd3473-7b24-44b0-84c1-bf3c4801df5e~4b4cca1c-d458-4310-819e-dd48572b12c4~ee8750ed-a7fb-453f-bfca-2aa8b3fb064c',
              x16: 'WS - Educate me',
              x17: 'News',
              x18: false,
            },
          },
          user: {
            isPersonalisationOn: false,
            isSignedIn: false,
            hashedId: null,
          },
        },
        eventDetails: {
          eventName: 'pageView',
        },
      });
    });

    it('should return the correct language param when service is Ukrainian and pageData language is Ukrainian on Amp', () => {
      const mockAmp = jest.fn().mockReturnValue('amp-return-value');
      // @ts-expect-error - we need to mock these functions to ensure tests are deterministic
      amp.default = mockAmp;

      const {
        metadata: { atiAnalytics, type },
      } = styUkrainianAssetData;

      render(<ATIAnalytics />, {
        ...defaultRenderProps,
        pageMetadata: { atiAnalytics, type: type as PageTypes },
        isAmp: true,
        pageData: styUkrainianAssetData,
        pageType: STORY_PAGE,
        service: 'ukrainian',
      });

      const { reverbParams } = mockAmp.mock.calls[0][0];

      expect(reverbParams.params.page).toEqual({
        contentId:
          'urn:bbc:cps:curie:asset:9e539daf-1d79-4630-900c-7db33c4bf1ac',
        contentType: 'article',
        destination: 'WS_NEWS_LANGUAGES_TEST',
        name: 'news::ukrainian.news.story.53561143.page',
        producer: 'UKRAINIAN',
        additionalProperties: {
          app_name: 'news-ukrainian',
          app_type: 'amp',
          content_language: 'uk',
          experience_presentation: 'stale',
          product_platform: null,
          referrer_url: '${documentReferrer}',
          x5: '${sourceUrl}',
          x8: 'simorgh',
          x9: 'Виробництво%20героїну%20зросло%20завдяки%20сонячним%20батареям.%20Погляд%20з%20Британії%20-%20BBC%20News%20Україна',
          x11: '2020-07-28T13:25:13.000Z',
          x12: '2020-07-28T13:25:13.000Z',
          x13: 'Afghanistan~Drug+use~Drugs+trade~Ukraine',
          x14: '1a5696c5-07d0-4a08-8b54-41ad5cd534b6~37cd3473-7b24-44b0-84c1-bf3c4801df5e~4b4cca1c-d458-4310-819e-dd48572b12c4~ee8750ed-a7fb-453f-bfca-2aa8b3fb064c',
          x16: 'WS - Educate me',
          x17: 'News',
          x18: false,
        },
      });
    });

    it('should return the correct language param when service is Ukrainian and pageData language is Russian on canonical', () => {
      const mockCanonical = jest.fn().mockReturnValue('canonical-return-value');
      // @ts-expect-error - we need to mock these functions to ensure tests are deterministic
      canonical.default = mockCanonical;

      const {
        metadata: { atiAnalytics, type },
      } = styUkrainianInRussianAssetData;

      render(<ATIAnalytics />, {
        ...defaultRenderProps,
        pageMetadata: { atiAnalytics, type: type as PageTypes },
        isAmp: false,
        pageData: styUkrainianInRussianAssetData,
        pageType: STORY_PAGE,
        service: 'ukrainian',
      });

      const { reverbParams } = mockCanonical.mock.calls[0][0];

      expect(reverbParams).toEqual({
        params: {
          env: 'test',
          page: {
            contentId:
              'urn:bbc:cps:curie:asset:307108d3-9bcc-4829-990c-4b42c1290258',
            contentType: 'article',
            destination: 'WS_NEWS_LANGUAGES_TEST',
            name: 'russian_features::ukrainian.russian_features.story.53477115.page',
            producer: 'UKRAINIAN',
            additionalProperties: {
              app_name: 'news-ukrainian',
              app_type: 'responsive',
              content_language: 'ru',
              experience_presentation: 'stale',
              product_platform: null,
              referrer_url: null,
              x5: 'http%3A%2F%2Flocalhost%2F',
              x8: 'simorgh',
              x9: 'Карта%20новых%20районов%20Украины:%20кто%20и%20кого%20поглотил%20-%20BBC%20News%20Україна',
              x11: '2020-07-21T13:00:09.000Z',
              x12: '2020-07-21T13:00:09.000Z',
              x13: 'Society~Politics~Ukraine',
              x14: '5307a8d9-f620-40f5-92d4-f99c919a6ffa~75612fa6-147c-4a43-97fa-fcf70d9cced3~ee8750ed-a7fb-453f-bfca-2aa8b3fb064c',
              x16: 'WS - Update me',
              x17: 'News',
              x18: false,
            },
          },
          user: {
            isPersonalisationOn: false,
            isSignedIn: false,
            hashedId: null,
          },
        },
        eventDetails: {
          eventName: 'pageView',
        },
      });
    });

    it('should return the correct language param when service is Ukrainian and pageData language is Russian on Amp', () => {
      const mockAmp = jest.fn().mockReturnValue('amp-return-value');
      // @ts-expect-error - we need to mock these functions to ensure tests are deterministic
      amp.default = mockAmp;

      const {
        metadata: { atiAnalytics, type },
      } = styUkrainianInRussianAssetData;

      render(<ATIAnalytics />, {
        ...defaultRenderProps,
        pageMetadata: { atiAnalytics, type: type as PageTypes },
        isAmp: true,
        pageData: styUkrainianInRussianAssetData,
        pageType: STORY_PAGE,
        service: 'ukrainian',
      });

      const { reverbParams } = mockAmp.mock.calls[0][0];

      expect(reverbParams.params.page).toEqual({
        contentId:
          'urn:bbc:cps:curie:asset:307108d3-9bcc-4829-990c-4b42c1290258',
        contentType: 'article',
        destination: 'WS_NEWS_LANGUAGES_TEST',
        name: 'russian_features::ukrainian.russian_features.story.53477115.page',
        producer: 'UKRAINIAN',
        additionalProperties: {
          app_name: 'news-ukrainian',
          app_type: 'amp',
          content_language: 'ru',
          experience_presentation: 'stale',
          product_platform: null,
          referrer_url: '${documentReferrer}',
          x5: '${sourceUrl}',
          x8: 'simorgh',
          x9: 'Карта%20новых%20районов%20Украины:%20кто%20и%20кого%20поглотил%20-%20BBC%20News%20Україна',
          x11: '2020-07-21T13:00:09.000Z',
          x12: '2020-07-21T13:00:09.000Z',
          x13: 'Society~Politics~Ukraine',
          x14: '5307a8d9-f620-40f5-92d4-f99c919a6ffa~75612fa6-147c-4a43-97fa-fcf70d9cced3~ee8750ed-a7fb-453f-bfca-2aa8b3fb064c',
          x16: 'WS - Update me',
          x17: 'News',
          x18: false,
        },
      });
    });
  });

  describe('Reverb', () => {
    it('should supply reverbParams when Reverb is enabled', () => {
      const mockCanonical = jest.fn().mockReturnValue('canonical-return-value');
      // @ts-expect-error - we need to mock these functions to ensure tests are deterministic
      canonical.default = mockCanonical;

      const {
        metadata: { atiAnalytics, type },
      } = articleDataNews;

      render(<ATIAnalytics />, {
        ...defaultRenderProps,
        pageMetadata: { atiAnalytics, type },
        isAmp: false,
        pageData: articleDataNews,
        pageType: ARTICLE_PAGE,
        service: 'pidgin',
        isUK: true,
      });

      const { reverbParams } = mockCanonical.mock.calls[0][0];

      expect(reverbParams.params.page).toEqual({
        contentId: 'urn:bbc:optimo:c0000000001o',
        contentType: 'article',
        destination: 'WS_NEWS_LANGUAGES_TEST',
        name: 'news.articles.c0000000001o.page',
        producer: 'PIDGIN',
        additionalProperties: {
          app_name: 'news-pidgin',
          app_type: 'responsive',
          content_language: 'en-gb',
          experience_presentation: 'stale',
          product_platform: null,
          referrer_url: null,
          x5: 'http%3A%2F%2Flocalhost%2F',
          x8: 'simorgh',
          x9: 'Article%20Headline%20for%20SEO',
          x10: null,
          x11: '2018-01-01T12:01:00.000Z',
          x12: '2018-01-01T14:00:00.000Z',
          x13: 'Royal+Wedding+2018~Duchess+of+Sussex',
          x14: '2351f2b2-ce36-4f44-996d-c3c4f7f90eaa~803eaeb9-c0c3-4f1b-9a66-90efac3df2dc',
          x16: '',
          x17: 'Royal+Wedding+2018~Duchess+of+Sussex',
          x18: false,
        },
      });
    });

    it('should call AmpATIAnalytics when platform is Amp', () => {
      const mockAmp = jest.fn().mockReturnValue('amp-return-value');

      // @ts-expect-error - we need to mock these functions to ensure tests are deterministic
      amp.default = mockAmp;
      const {
        metadata: { atiAnalytics, type },
      } = articleDataNews;

      render(<ATIAnalytics />, {
        ...defaultRenderProps,
        pageMetadata: { atiAnalytics, type },
        isAmp: true,
        pageData: articleDataNews,
        pageType: ARTICLE_PAGE,
        service: 'pidgin',
        isUK: true,
      });

      const { reverbParams } = mockAmp.mock.calls[0][0];

      expect(reverbParams.params.page).toEqual({
        contentId: 'urn:bbc:optimo:c0000000001o',
        contentType: 'article',
        destination: 'WS_NEWS_LANGUAGES_TEST',
        name: 'news.articles.c0000000001o.page',
        producer: 'PIDGIN',
        additionalProperties: {
          app_name: 'news-pidgin',
          app_type: 'amp',
          content_language: 'en-gb',
          experience_presentation: 'stale',
          product_platform: null,
          referrer_url: '${documentReferrer}',
          x5: '${sourceUrl}',
          x8: 'simorgh',
          x9: 'Article%20Headline%20for%20SEO',
          x10: null,
          x11: '2018-01-01T12:01:00.000Z',
          x12: '2018-01-01T14:00:00.000Z',
          x13: 'Royal+Wedding+2018~Duchess+of+Sussex',
          x14: '2351f2b2-ce36-4f44-996d-c3c4f7f90eaa~803eaeb9-c0c3-4f1b-9a66-90efac3df2dc',
          x16: '',
          x17: 'Royal+Wedding+2018~Duchess+of+Sussex',
          x18: false,
        },
      });
    });

    it('should render the AmpGeo component when platform is Amp', () => {
      const {
        metadata: { atiAnalytics, type },
      } = articleDataNews;

      const { container } = render(<ATIAnalytics />, {
        ...defaultRenderProps,
        pageMetadata: { atiAnalytics, type },
        isAmp: true,
        pageData: articleDataNews,
        pageType: ARTICLE_PAGE,
        service: 'pidgin',
        isUK: true,
      });

      expect(container.querySelectorAll('amp-geo').length).toEqual(1);
      const ampGeo = container.querySelector('amp-geo');
      expect(
        ampGeo?.querySelectorAll('script[type="application/json"]').length,
      ).toEqual(1);
    });
  });

  describe('Resonance', () => {
    it('should pass resonanceParams to CanonicalATIAnalytics for services with resonanceEnabled', () => {
      const mockCanonical = jest.fn().mockReturnValue('canonical-return-value');
      // @ts-expect-error - we need to mock these functions to ensure tests are deterministic
      canonical.default = mockCanonical;

      const {
        metadata: { atiAnalytics, type },
      } = articleDataNews;

      render(<ATIAnalytics />, {
        ...defaultRenderProps,
        pageMetadata: { atiAnalytics, type },
        isAmp: false,
        pageData: articleDataNews,
        pageType: ARTICLE_PAGE,
        service: 'arabic',
      });

      const { resonanceParams } = mockCanonical.mock.calls[0][0];

      expect(resonanceParams).toEqual({
        baseProperties: {
          app: { name: 'news-arabic', type: 'responsive' },
          destination: 'WS_NEWS_LANGUAGES_TEST',
          hashedUserId: undefined,
          pageName: 'news.articles.c0000000001o.page',
          producer: 'ARABIC',
          siteId: 598343,
        },
        pageviewProperties: {
          contentId: 'urn:bbc:optimo:c0000000001o',
          contentType: 'article',
          language: 'en-gb',
          ldpIds:
            '2351f2b2-ce36-4f44-996d-c3c4f7f90eaa~803eaeb9-c0c3-4f1b-9a66-90efac3df2dc',
          ldpTags: 'Royal+Wedding+2018~Duchess+of+Sussex',
          pubUpdateDate: '2018-01-01T14:00:00Z',
          publicationDate: '2018-01-01T12:01:00Z',
        },
        resonanceProperties: {
          mode: 'test',
        },
      });
    });

    it('should pass null resonanceParams to CanonicalATIAnalytics for services without resonanceEnabled', () => {
      const mockCanonical = jest.fn().mockReturnValue('canonical-return-value');
      // @ts-expect-error - we need to mock these functions to ensure tests are deterministic
      canonical.default = mockCanonical;

      const {
        metadata: { atiAnalytics, type },
      } = articleDataNews;

      render(<ATIAnalytics />, {
        ...defaultRenderProps,
        pageMetadata: { atiAnalytics, type },
        isAmp: false,
        pageData: articleDataNews,
        pageType: ARTICLE_PAGE,
        service: 'news',
      });

      const { resonanceParams } = mockCanonical.mock.calls[0][0];

      expect(resonanceParams).toBeNull();
    });

    it('should not pass resonanceParams to AmpATIAnalytics', () => {
      const mockAmp = jest.fn().mockReturnValue('amp-return-value');
      // @ts-expect-error - we need to mock these functions to ensure tests are deterministic
      amp.default = mockAmp;

      const {
        metadata: { atiAnalytics, type },
      } = articleDataNews;

      render(<ATIAnalytics />, {
        ...defaultRenderProps,
        pageMetadata: { atiAnalytics, type },
        isAmp: true,
        pageData: articleDataNews,
        pageType: ARTICLE_PAGE,
        service: 'arabic',
      });

      const ampProps = mockAmp.mock.calls[0][0];

      expect(ampProps).not.toHaveProperty('resonanceParams');
    });
  });
});
