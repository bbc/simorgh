/* eslint-disable import/no-relative-packages */
import { ARTICLE_PAGE } from '#app/routes/utils/pageTypes';
import {
  assertPageView,
  assertResonancePageView,
} from '../../specialFeatures/atiAnalytics/assertions';
import runTestsForPage, {
  TestDataType,
} from '../../../support/helpers/runTestsForPage';
import testsForAllPages from '../../testsForAllPages';
import testsForAllCanonicalPages from '../../testsForAllCanonicalPages';
import testsForAllAMPPages from '../../testsForAllAMPPages';
import canonicalAndAmpArticleTests from './tests';
import ampArticleTests from './testsForAMPOnly';
import canonicalArticleTests from './testsForCanonicalOnly';
import liteArticleTests from './testsForLiteOnly';

import {
  assertContinueReadingButtonComponentClick,
  assertContinueReadingButtonComponentView,
} from '../../specialFeatures/atiAnalytics/assertions/continueReadingButton';
import {
  assertTopBarOJComponentClick,
  assertTopBarOJComponentView,
} from '../../specialFeatures/atiAnalytics/assertions/topBarOjs';
import {
  assertArticleLiteSiteLinkComponentClick,
  assertArticleLiteSiteLinkComponentView,
} from '../../specialFeatures/atiAnalytics/assertions/articleLiteSiteLink';
import {
  assertTopStoriesComponentClick,
  assertTopStoriesComponentView,
} from '../../specialFeatures/atiAnalytics/assertions/topStories';
import {
  assertFeaturesAnalysisComponentClick,
  assertFeaturesAnalysisComponentView,
} from '../../specialFeatures/atiAnalytics/assertions/featuresAnalysis';
import {
  assertPodcastPromoComponentClick,
  assertPodcastPromoComponentView,
} from '../../specialFeatures/atiAnalytics/assertions/podcastPromo';
import {
  assertRelatedTopicsComponentClick,
  assertRelatedTopicsComponentView,
} from '../../specialFeatures/atiAnalytics/assertions/relatedTopics';
import {
  assertRelatedContentComponentClick,
  assertRelatedContentComponentView,
} from '../../specialFeatures/atiAnalytics/assertions/relatedContent';
import {
  assertMostReadComponentClick,
  assertMostReadComponentView,
  assertMostReadResonanceComponentClick,
  assertMostReadResonanceComponentView,
} from '../../specialFeatures/atiAnalytics/assertions/mostRead';
import {
  assertLatestMediaComponentClick,
  assertLatestMediaComponentView,
} from '../../specialFeatures/atiAnalytics/assertions/latestMedia';
import {
  assertSocialEmbedComponentClick,
  assertSocialEmbedComponentView,
} from '../../specialFeatures/atiAnalytics/assertions/socialEmbed';
import {
  assertArticleLinksBlockComponentClick,
  assertArticleLinksBlockComponentView,
} from '../../specialFeatures/atiAnalytics/assertions/articleLinksBlock';
import getPathWithSuffix from '../../../support/helpers/getPathWithSuffix';
import assertLiteSiteToMainSiteClick from '../../specialFeatures/atiAnalytics/assertions/liteSiteSummary';
import type { AtiAssertionFnProps } from '../../specialFeatures/atiAnalytics/assertions/type';

type AtiTestParams = AtiAssertionFnProps & {
  contentType: string;
  expectsResonanceEvents?: boolean;
};

type AtiTestDataType = Omit<
  TestDataType,
  | 'service'
  | 'siteId'
  | 'pageIdentifier'
  | 'applicationType'
  | 'contentType'
  | 'tests'
> &
  AtiTestParams & {
    tests: ((props: AtiTestParams) => void)[];
  };

const canonicalTests = [
  testsForAllPages,
  testsForAllCanonicalPages,
  canonicalAndAmpArticleTests,
  canonicalArticleTests,
];

const ampTests = [
  testsForAllPages,
  testsForAllAMPPages,
  canonicalAndAmpArticleTests,
  ampArticleTests,
];

const smokeCanonicalTestSuites = [
  {
    path: '/gahuza/articles/c5y51yxeg53o',
    runforEnv: ['local', 'live'],
    service: 'gahuza',
    tests: [...canonicalTests],
  },
  {
    path: '/hindi/articles/c0kprrej277o',
    runforEnv: ['live'],
    service: 'hindi',
    tests: [...canonicalTests],
  },
  {
    path: '/mundo/articles/ce42wzqr2mko',
    runforEnv: ['local', 'test'],
    service: 'mundo',
    tests: [...canonicalTests],
  },
  {
    path: '/mundo/articles/cle16n19nd9o',
    runforEnv: ['test'],
    service: 'mundo',
    tests: [...canonicalTests],
  },
  {
    path: '/mundo/articles/ce7p1pw7165o',
    runforEnv: ['live'],
    service: 'mundo',
    tests: [...canonicalTests],
  },
  {
    path: '/persian/articles/cej3lzd5e0go',
    runforEnv: ['local'],
    service: 'persian',
    tests: [...canonicalTests],
  },
  {
    path: '/persian/articles/cld9872jgyjo',
    runforEnv: ['live'],
    service: 'persian',
    tests: [...canonicalTests],
  },
  {
    path: '/persian/articles/crgxnrdl1xvo',
    runforEnv: ['live'],
    service: 'persian',
    tests: [...canonicalTests],
  },
  {
    path: '/pidgin/articles/cgwk9w4zlg8o',
    runforEnv: ['live'],
    service: 'pidgin',
    tests: [...canonicalTests],
  },
  {
    path: '/pidgin/articles/crrrkxz2k0ko',
    runforEnv: ['test'],
    service: 'pidgin',
    tests: [...canonicalTests],
  },
  {
    path: '/pidgin/articles/cwl08rd38l6o',
    runforEnv: ['local', 'test'],
    service: 'pidgin',
    tests: [...canonicalTests],
  },
  {
    path: '/pidgin/articles/cw8qv1d11l9o',
    runforEnv: ['live'],
    service: 'pidgin',
    tests: [...canonicalTests],
  },
  {
    path: '/scotland/articles/czwj5l0n210o',
    runforEnv: ['local'],
    service: 'scotland',
    tests: [...canonicalTests],
  },
  {
    path: '/serbian/articles/c805k05kr73o/cyr',
    runforEnv: ['local'],
    service: 'serbian',
    variant: 'cyr',
    tests: [...canonicalTests],
  },
  {
    path: '/serbian/articles/c805k05kr73o/lat',
    runforEnv: ['local'],
    service: 'serbian',
    variant: 'lat',
    tests: [...canonicalTests],
  },
  {
    path: '/zhongwen/articles/c3xd4x9prgyo/simp',
    runforEnv: ['local'],
    service: 'zhongwen',
    variant: 'simp',
    tests: [...canonicalTests],
  },
  {
    path: '/zhongwen/articles/c3xd4x9prgyo/trad',
    runforEnv: ['local'],
    service: 'zhongwen',
    variant: 'trad',
    tests: [...canonicalTests],
  },
];

const nonSmokeCanonicalTestSuites = [
  {
    path: '/afaanoromoo/articles/c4g19kgl85ko',
    runforEnv: ['test'],
    service: 'afaanoromoo',
    tests: [...canonicalTests],
  },
  {
    path: '/afrique/articles/cz216x22106o',
    runforEnv: ['test'],
    service: 'afrique',
    tests: [...canonicalTests],
  },
  {
    path: '/arabic/articles/cl5m3453w36o',
    runforEnv: ['test'],
    service: 'arabic',
    tests: [...canonicalTests],
  },
  {
    path: '/azeri/articles/cv0lm08kngmo',
    runforEnv: ['live'],
    service: 'azeri',
    tests: [...canonicalTests],
  },
  {
    path: '/dari/articles/c502ljngpqeo',
    runforEnv: ['local'],
    service: 'dari',
    tests: [...canonicalTests],
  },
  {
    path: '/gahuza/articles/cey23zx8wx8o',
    runforEnv: ['test'],
    service: 'gahuza',
    tests: [...canonicalTests],
  },
  // TODO: Disabling as upstream services won't return Most Read data on test.
  // {
  //   path: '/japanese/articles/cdd6p3r9g7jo',
  //   runforEnv: ['test'],
  //   service: 'japanese',
  //   tests: [...canonicalTests],
  // },
  // {
  //   path: '/japanese/articles/cj4m7n5nrd8o',
  //   runforEnv: ['live'],
  //   service: 'japanese',
  //   tests: [...canonicalTests],
  // },
  {
    path: '/kyrgyz/articles/c414v42gy75o',
    runforEnv: ['live'],
    service: 'kyrgyz',
    tests: [...canonicalTests],
  },
  {
    path: '/kyrgyz/articles/c41knv20gk7o',
    runforEnv: ['live'],
    service: 'kyrgyz',
    tests: [...canonicalTests],
  },
  {
    path: '/kyrgyz/articles/cpgx4k72wv4o',
    runforEnv: ['live'],
    service: 'kyrgyz',
    tests: [...canonicalTests],
  },
  {
    path: '/magyarul/articles/cjxvnv0rvr0o',
    runforEnv: ['local', 'test'],
    service: 'magyarul',
    tests: [...canonicalTests],
  },
  {
    path: '/magyarul/articles/cwy04ln10zdo',
    runforEnv: ['live'],
    service: 'magyarul',
    tests: [...canonicalTests],
  },
  {
    path: '/romania/articles/c2x404ljvkro',
    runforEnv: ['local', 'test'],
    service: 'romania',
    tests: [...canonicalTests],
  },
  {
    path: '/romania/articles/c3rynpp24dwo',
    runforEnv: ['live'],
    service: 'romania',
    tests: [...canonicalTests],
  },
  {
    path: '/mundo/articles/ce7p1pw7165o',
    runforEnv: ['live'],
    service: 'mundo',
    tests: [...canonicalTests],
  },
  {
    path: '/nepali/articles/c16ljg1v008o',
    runforEnv: ['live'],
    service: 'nepali',
    tests: [...canonicalTests],
  },
  {
    path: '/polska/articles/c639526lxlro',
    runforEnv: ['local', 'test'],
    service: 'polska',
    tests: [...canonicalTests],
  },
  {
    path: '/tamil/articles/cqxdxv159rlo',
    runforEnv: ['local', 'live'],
    service: 'tamil',
    tests: [...canonicalTests],
  },
  {
    path: '/ukrainian/articles/c8zv0eed9gko',
    runforEnv: ['live'],
    service: 'ukrainian',
    tests: [...canonicalTests],
  },
];

const atiAnalyticsTestSuites: AtiTestDataType[] = [
  {
    path: '/arabic/articles/c8j91j2ljppo',
    runforEnv: ['local', 'live'],
    service: 'arabic',
    pageIdentifier: 'arabic.articles.c8j91j2ljppo.page',
    siteId: 5,
    applicationType: 'responsive',
    contentType: 'article',
    tests: [
      assertResonancePageView,
      assertMostReadResonanceComponentView,
      assertMostReadResonanceComponentClick,
    ],
  },
  {
    path: '/hausa/articles/cw43vy8zdjvo',
    runforEnv: ['local', 'live'],
    service: 'hausa',
    pageIdentifier: 'hausa.articles.cw43vy8zdjvo.page',
    siteId: 51,
    applicationType: 'responsive',
    contentType: 'article-sfv',
    tests: [
      assertPageView,
      assertResonancePageView,
      assertLatestMediaComponentView,
      assertLatestMediaComponentClick,
    ],
  },
  {
    path: '/hindi/articles/cn8xe1llnyyo',
    runforEnv: ['live'],
    service: 'hindi',
    pageIdentifier: 'hindi.articles.cn8xe1llnyyo.page',
    siteId: 52,
    applicationType: 'responsive',
    contentType: 'article',
    tests: [
      assertContinueReadingButtonComponentClick,
      assertContinueReadingButtonComponentView,
    ],
  },
  {
    path: '/gahuza/articles/c5y51yxeg53o',
    runforEnv: ['local'],
    service: 'gahuza',
    pageIdentifier: 'gahuza.articles.c5y51yxeg53o.page',
    siteId: 40,
    applicationType: 'responsive',
    contentType: 'article',
    tests: [
      assertPageView,
      assertArticleLiteSiteLinkComponentView,
      assertArticleLiteSiteLinkComponentClick,
      assertFeaturesAnalysisComponentView,
      assertFeaturesAnalysisComponentClick,
      assertMostReadComponentView,
      assertMostReadComponentClick,
      assertPodcastPromoComponentView,
      assertPodcastPromoComponentClick,
      // assertRelatedTopicsComponentView,
      // assertRelatedTopicsComponentClick,
      assertRelatedContentComponentView,
      assertRelatedContentComponentClick,
      assertTopStoriesComponentView,
      assertTopStoriesComponentClick,
    ],
  },
  {
    path: '/pidgin/articles/ce9wk6glg4lo',
    runforEnv: ['local', 'live'],
    service: 'pidgin',
    pageIdentifier: 'pidgin.articles.ce9wk6glg4lo.page',
    siteId: 70,
    applicationType: 'responsive',
    contentType: 'article',
    tests: [
      assertPageView,
      assertFeaturesAnalysisComponentView,
      assertMostReadComponentView,
      assertMostReadComponentClick,
      // assertRelatedTopicsComponentView,
      // assertRelatedTopicsComponentClick,
      assertRelatedContentComponentView,
      assertRelatedContentComponentClick,
      assertTopStoriesComponentView,
      assertTopStoriesComponentClick,
      assertSocialEmbedComponentView,
      assertSocialEmbedComponentClick,
    ],
  },
  {
    path: '/pidgin/articles/cyv3zm4y428o',
    runforEnv: ['live'],
    service: 'pidgin',
    pageIdentifier: 'pidgin.articles.cyv3zm4y428o.page',
    siteId: 70,
    applicationType: 'responsive',
    contentType: 'article',
    tests: [
      assertPageView,
      assertFeaturesAnalysisComponentView,
      assertFeaturesAnalysisComponentClick,
      assertMostReadComponentView,
      assertMostReadComponentClick,
      // assertRelatedTopicsComponentView,
      // assertRelatedTopicsComponentClick,
      assertRelatedContentComponentView,
      assertRelatedContentComponentClick,
      assertTopStoriesComponentView,
      assertTopStoriesComponentClick,
      assertArticleLinksBlockComponentClick,
      assertArticleLinksBlockComponentView,
    ],
  },
  {
    path: '/pidgin/articles/cw0x29n2pvqo',
    runforEnv: ['local', 'live'],
    service: 'pidgin',
    pageIdentifier: 'pidgin.articles.cw0x29n2pvqo.page',
    siteId: 70,
    applicationType: 'responsive',
    contentType: 'article-sfv',
    tests: [
      assertPageView,
      assertLatestMediaComponentClick,
      assertLatestMediaComponentView,
      // assertRelatedTopicsComponentView,
      // assertRelatedTopicsComponentClick,
      assertRelatedContentComponentView,
      assertRelatedContentComponentClick,
    ],
  },
  {
    path: '/polska/articles/c639526lxlro',
    runforEnv: ['local'],
    service: 'polska',
    headers: {
      'mvt-newswb_ws_topbarojs_read_more': 'experiment;top-bar-top-stories',
    },
    pageIdentifier: 'polska.articles.c639526lxlro.page',
    siteId: 135,
    applicationType: 'responsive',
    contentType: 'article',
    tests: [
      assertPageView,
      assertTopBarOJComponentClick,
      assertTopBarOJComponentView,
    ],
  },
  {
    path: '/magyarul/articles/cwy04ln10zdo',
    runforEnv: ['live'],
    service: 'magyarul',
    pageIdentifier: 'magyarul.articles.cwy04ln10zdo.page',
    siteId: 134,
    applicationType: 'responsive',
    contentType: 'article',
    tests: [assertPageView],
  },
  {
    path: '/romania/articles/c3rynpp24dwo',
    runforEnv: ['live'],
    service: 'romania',
    pageIdentifier: 'romania.articles.c3rynpp24dwo.page',
    siteId: 136,
    applicationType: 'responsive',
    contentType: 'article',
    tests: [assertPageView],
  },
];

const canonicalTestSuites = Cypress.env('SMOKE')
  ? smokeCanonicalTestSuites
  : nonSmokeCanonicalTestSuites;

const ampTestSuites = canonicalTestSuites.map(testSuite => {
  return {
    ...testSuite,
    path: `${testSuite.path}.amp`,
    tests: [...ampTests],
  };
});

const liteTestSuites = canonicalTestSuites
  .filter(({ service }) => service !== 'news')
  .map(testSuite => {
    return {
      ...testSuite,
      path: `${testSuite.path}.lite`,
      tests: [liteArticleTests],
    };
  });

const atiAmpTestSuites = atiAnalyticsTestSuites.map(testSuite => {
  return {
    ...testSuite,
    path: getPathWithSuffix({ path: testSuite.path, suffix: '.amp' }),
    applicationType: 'amp',
    tests: [assertPageView, assertResonancePageView], // asserts that the Resonance page view is not sent for amp articles - runs on all services - so will need refactoring once we are sending for specific services.
  };
});

const atiLiteTestSuites = atiAnalyticsTestSuites
  .filter(({ path, service }) => path !== '/ws/languages' && service !== 'news')
  .map(testSuite => {
    const excludedLiteTests: AtiTestDataType['tests'] = [
      assertPodcastPromoComponentView, // Podcast promo removed from lite article pages
      assertPodcastPromoComponentClick, // Podcast promo removed from lite article pages
      assertSocialEmbedComponentView, // Social embeds removed from lite article pages
      assertSocialEmbedComponentClick, // Social embeds removed from lite article pages
      assertArticleLiteSiteLinkComponentView, // Lite Site Link only displayed on canonical article pages
      assertArticleLiteSiteLinkComponentClick, // Lite Site Link only displayed on canonical article pages
      assertFeaturesAnalysisComponentClick, // Features & Analysis component click event test not working on lite pages
      assertTopBarOJComponentView, // Top Bar onward journeys are not shown on Lite pages
      assertMostReadResonanceComponentView, // Resonance events are not sent on Lite pages
    ];

    const liteSiteTests = testSuite.tests
      .filter(test => !excludedLiteTests.includes(test))
      .filter(
        test =>
          // Exclude component click tests, as component click support is not supported on all components yet
          !test.name.toLowerCase().includes('click'),
      );

    // All lite enabled pages should have the Lite Site Summary component
    liteSiteTests.push(assertLiteSiteToMainSiteClick);

    return {
      ...testSuite,
      path: getPathWithSuffix({ path: testSuite.path, suffix: '.lite' }),
      applicationType: 'lite',
      tests: [...liteSiteTests],
    };
  });

runTestsForPage({
  pageType: ARTICLE_PAGE,
  beforeEachFns: [],
  testSuites: [
    ...atiAmpTestSuites,
    ...atiAnalyticsTestSuites.filter(({ service }) => service !== 'news'),
    ...atiLiteTestSuites,
  ] as TestDataType[],
});

runTestsForPage({
  pageType: ARTICLE_PAGE,
  beforeEachFns: [],
  testSuites: [...canonicalTestSuites, ...ampTestSuites, ...liteTestSuites],
  deleteServiceWorker: true,
});
