import { use } from 'react';

import { Theme } from '@emotion/react';

import MapRegistrationBannerExperiment from '#app/components/Account/MapRegistrationBannerExperiment';
import ComscoreAnalytics from '#app/components/ComscoreAnalytics';
import { BylineLinkedData } from '#app/components/LinkedData/types';
import MediaLoader from '#app/components/MediaLoader';
import { MediaBlock } from '#app/components/MediaLoader/types';
import NielsenAnalytics from '#app/components/NielsenAnalytics';
import OptimizelyPageMetrics from '#app/components/OptimizelyPageMetrics';
import SaveArticleButton from '#app/components/SaveArticleButton';
import extractSaveArticleProps from '#app/lib/utilities/extractSaveArticleProps';
import { MediaOverrides } from '#app/models/types/media';
import {
  Article,
  OptimoBylineBlock,
  OptimoBylineContributorBlock,
} from '#app/models/types/optimo';
import {
  MEDIA_ARTICLE_PAGE,
  MEDIA_ASSET_PAGE,
} from '#app/routes/utils/pageTypes';
import ArticleLinksBlock from '../../components/ArticleLinksBlock';
import ArticleMetadata from '../../components/ArticleMetadata';
import ATIAnalytics from '../../components/ATIAnalytics';
import Byline from '../../components/Byline';
import {
  bylineExtractor,
  categoryName,
  getAuthorTwitterHandle,
} from '../../components/Byline/utilities';
import ChartbeatAnalytics from '../../components/ChartbeatAnalytics';
import EmbedHtml from '../../components/Embeds/EmbedHtml';
import EmbedImages from '../../components/Embeds/EmbedImages';
import OEmbedLoader from '../../components/Embeds/OEmbed';
import ImageWithCaption from '../../components/ImageWithCaption';
import LinkedData from '../../components/LinkedData';
import { isPortraitVideo } from '../../components/MediaLoader/utils/isPortraitVideo';
import RelatedContentSection from '../../components/RelatedContentSection';
import RelatedTopics from '../../components/RelatedTopics';
import TopicDiscovery from '../../components/TopicDiscovery';
import visuallyHiddenHeadline from '../../components/VisuallyHiddenHeadline';
import { RequestContext } from '../../contexts/RequestContext';
import { ServiceContext } from '../../contexts/ServiceContext';
import useToggle from '../../hooks/useToggle';
import Timestamp from '../../legacy/containers/ArticleTimestamp';
import Blocks from '../../legacy/containers/Blocks';
import fauxHeadline from '../../legacy/containers/FauxHeadline';
import gist from '../../legacy/containers/Gist';
import headings from '../../legacy/containers/Headings';
import SocialEmbedContainer from '../../legacy/containers/SocialEmbed';
import text from '../../legacy/containers/Text';
import filterForBlockType from '../../lib/utilities/blockHandlers';
import {
  getAboutTags,
  getArticleId,
  getArticleSection,
  getFirstPublished,
  getHeadline,
  getLang,
  getLastPublished,
  getMentions,
  getSummary,
} from '../../lib/utilities/parseAssetData';
import styles from './MediaArticlePage.styles';
import SecondaryColumn from './SecondaryColumn';
import { ComponentToRenderProps, TimestampProps } from './types';
import checkIsLiveMedia from './utils/checkIsLiveMedia';

const getAudioVideoComponent =
  (isCpsMap: boolean) => (props: ComponentToRenderProps) => {
    const { blocks } = props;
    const isPortrait = isPortraitVideo(blocks as MediaBlock[]);
    const className = isPortrait ? 'portrait-media-loader' : '';

    return (
      <div
        css={({ spacings }: Theme) => [
          `padding-top: ${spacings.TRIPLE}rem`,
          isCpsMap && styles.cafMediaPlayer,
          isPortrait && styles.portraitVideoPlayer,
        ]}
      >
        <MediaLoader blocks={blocks as MediaBlock[]} className={className} />
      </div>
    );
  };

const getLegacyMediaComponent =
  (isCpsMap: boolean, headline: string) => (props: ComponentToRenderProps) => {
    const mediaOverrides: MediaOverrides = {
      model: { pageTitleOverride: headline },
      type: 'mediaOverrides',
    };

    return (
      <div
        css={({ spacings }: Theme) => [
          `padding-top: ${spacings.TRIPLE}rem`,
          isCpsMap && styles.cafMediaPlayer,
        ]}
      >
        <MediaLoader blocks={[props, mediaOverrides] as MediaBlock[]} />
      </div>
    );
  };

const getBylineComponent =
  (
    hasByline: boolean,
    bylineContribBlocks: OptimoBylineContributorBlock[],
    firstPublished: string,
    lastPublished: string,
    showSaveArticleButton: boolean,
    pageData: Article,
  ) =>
  () =>
    hasByline ? (
      <>
        <Byline blocks={bylineContribBlocks}>
          <Timestamp
            firstPublished={new Date(firstPublished).getTime()}
            lastPublished={new Date(lastPublished).getTime()}
            popOut={false}
          />
        </Byline>
        {showSaveArticleButton && (
          <SaveArticleButton
            saveArticlePageData={extractSaveArticleProps(
              pageData,
              MEDIA_ARTICLE_PAGE,
            )}
          />
        )}
      </>
    ) : null;

const Links = (props: ComponentToRenderProps) => (
  <ArticleLinksBlock {...props} />
);

const getImageComponent =
  (preloadLeadImageToggle: boolean) => (props: ComponentToRenderProps) => (
    <ImageWithCaption
      {...props}
      sizes="(min-width: 1008px) 760px, 100vw"
      shouldPreload={preloadLeadImageToggle}
    />
  );

const getTimestampComponent =
  (showTimestamp: boolean, showSaveArticleButton: boolean, pageData: Article) =>
  (props: TimestampProps) =>
    showTimestamp ? (
      <>
        <Timestamp {...props} popOut={false} />
        {showSaveArticleButton && (
          <SaveArticleButton
            saveArticlePageData={extractSaveArticleProps(
              pageData,
              MEDIA_ARTICLE_PAGE,
            )}
          />
        )}
      </>
    ) : null;

const MediaArticlePage = ({ pageData }: { pageData: Article }) => {
  const { pageType, isAmp, isLite, isApp } = use(RequestContext);

  const { articleAuthor, isTrustProjectParticipant, showRelatedTopics } =
    use(ServiceContext);
  const { enabled: preloadLeadImageToggle } = useToggle('preloadLeadImage');
  const { enabled: topicDiscoveryEnabled } = useToggle('topicDiscovery');

  const headline = getHeadline(pageData) ?? '';
  const description = getSummary(pageData) || getHeadline(pageData);
  const firstPublished = getFirstPublished(pageData);
  const lastPublished = getLastPublished(pageData);
  const aboutTags = getAboutTags(pageData);
  const topics = pageData?.metadata?.topics ?? [];
  const blocks = pageData?.content?.model?.blocks ?? [];

  const bylineBlock = blocks.find(
    block => block.type === 'byline',
  ) as OptimoBylineBlock;

  const bylineContribBlocks = bylineBlock?.model?.blocks || [];

  const bylineLinkedData = bylineExtractor({
    blocks: bylineContribBlocks,
    pageType,
  }) as BylineLinkedData[];

  const hasByline = bylineLinkedData.length > 0;

  const articleAuthorTwitterHandle = hasByline
    ? getAuthorTwitterHandle(blocks)
    : null;

  const taggings = pageData?.metadata?.passport?.taggings ?? [];

  const formats = pageData?.metadata?.passport?.predicates?.formats ?? [];

  const {
    metadata: { type },
  } = pageData;

  const isCpsMap = type === MEDIA_ASSET_PAGE;
  const isTC2Asset = pageData?.metadata?.analyticsLabels?.contentId
    ?.split(':')
    ?.includes('topcat');
  const showSaveArticleButton = !isCpsMap && !isTC2Asset;

  const promoImageBlocks =
    pageData?.promo?.images?.defaultPromoImage?.blocks ?? [];

  const promoImageAltTextBlock = filterForBlockType(
    promoImageBlocks,
    'altText',
  );

  const promoImageRawBlock = filterForBlockType(promoImageBlocks, 'rawImage');

  const promoImageAltText =
    promoImageAltTextBlock?.model?.blocks?.[0]?.model?.blocks?.[0]?.model?.text;

  const promoImage = promoImageRawBlock?.model?.locator;

  const showTopicDiscovery =
    topicDiscoveryEnabled && !isAmp && !isLite && !isApp;
  const showTopics = Boolean(
    showRelatedTopics && topics.length > 0 && !showTopicDiscovery,
  );

  const isLiveMedia = checkIsLiveMedia(blocks);

  const showTimestamp = Boolean(!hasByline && !isLiveMedia);

  const componentsToRender = {
    fauxHeadline,
    visuallyHiddenHeadline,
    headline: headings,
    subheadline: headings,
    audio: getAudioVideoComponent(isCpsMap),
    video: getAudioVideoComponent(isCpsMap),
    legacyMedia: getLegacyMediaComponent(isCpsMap, headline),
    text,
    byline: getBylineComponent(
      hasByline,
      bylineContribBlocks,
      firstPublished,
      lastPublished,
      showSaveArticleButton,
      pageData,
    ),
    image: getImageComponent(preloadLeadImageToggle),
    timestamp: getTimestampComponent(
      showTimestamp,
      showSaveArticleButton,
      pageData,
    ),
    social: SocialEmbedContainer,
    embedHtml: EmbedHtml,
    embedImages: EmbedImages,
    oEmbed: OEmbedLoader,
    group: gist,
    links: Links,
  };

  // metrics are gated by pageTypesForMetrics in the experiment registry; add
  // MEDIA_ARTICLE_PAGE to the map experiments there when ready
  // flags mirror article page for page views per visit tracking
  return (
    <div css={styles.pageWrapper}>
      <MapRegistrationBannerExperiment taggings={taggings} />
      <ATIAnalytics />
      <ChartbeatAnalytics
        categoryName={pageData?.metadata?.passport?.category?.categoryName}
        title={headline}
        taggings={taggings}
        producer={pageData?.metadata?.analyticsLabels?.producer}
      />
      <ComscoreAnalytics />
      <NielsenAnalytics />
      <ArticleMetadata
        articleId={getArticleId(pageData)}
        title={headline}
        author={articleAuthor}
        twitterHandle={articleAuthorTwitterHandle}
        firstPublished={!isLiveMedia && firstPublished}
        lastPublished={!isLiveMedia && lastPublished}
        section={getArticleSection(pageData)}
        aboutTags={aboutTags}
        mentionsTags={getMentions(pageData)}
        lang={getLang(pageData)}
        description={description}
        imageLocator={promoImage}
        imageAltText={promoImageAltText}
        hasAmpPage={!isTC2Asset}
      />
      <LinkedData
        showAuthor
        bylineLinkedData={bylineLinkedData}
        type={
          isCpsMap
            ? 'Article'
            : categoryName(isTrustProjectParticipant, taggings, formats)
        }
        seoTitle={headline}
        headline={headline}
        datePublished={firstPublished}
        dateModified={lastPublished}
        aboutTags={aboutTags}
        imageLocator={promoImage}
      />
      <div css={styles.grid}>
        <div css={isCpsMap ? styles.fullWidthContainer : styles.primaryColumn}>
          <main css={styles.mainContent} role="main">
            <Blocks blocks={blocks} componentsToRender={componentsToRender} />
          </main>
          <OptimizelyPageMetrics trackPageDepth />
          {showTopicDiscovery && <TopicDiscovery topics={topics} />}
          {showTopics && (
            <RelatedTopics css={styles.relatedTopics} topics={topics} />
          )}
          <RelatedContentSection content={blocks} />
        </div>
        {!isCpsMap && <SecondaryColumn pageData={pageData} />}
      </div>
    </div>
  );
};

export default MediaArticlePage;
