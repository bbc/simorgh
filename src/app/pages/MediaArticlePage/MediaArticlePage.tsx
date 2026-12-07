import { use, useMemo, useState } from 'react';
import { Theme } from '@emotion/react';
import MediaLoader from '#app/components/MediaLoader';
import PortraitVideoEndScreen from '#app/components/PortraitVideoEndScreen';
import { EventMapping, MediaBlock } from '#app/components/MediaLoader/types';
import {
  MEDIA_ARTICLE_PAGE,
  MEDIA_ASSET_PAGE,
} from '#app/routes/utils/pageTypes';
import { BylineLinkedData, Tag } from '#app/components/LinkedData/types';
import {
  Article,
  OptimoBlock,
  OptimoBylineBlock,
  OptimoBylineContributorBlock,
} from '#app/models/types/optimo';
import { MediaOverrides } from '#app/models/types/media';
import OptimizelyPageMetrics from '#app/components/OptimizelyPageMetrics';
import SaveArticleButton from '#app/components/SaveArticleButton';
import MapRegistrationBannerExperiment from '#app/components/Account/MapRegistrationBannerExperiment';
import extractSaveArticleProps from '#app/lib/utilities/extractSaveArticleProps';
import { LatestMedia } from './PagePromoSections/LatestMediaSection/types';
import useToggle from '../../hooks/useToggle';
import {
  getArticleId,
  getHeadline,
  getSummary,
  getFirstPublished,
  getLastPublished,
  getAboutTags,
  getArticleSection,
  getMentions,
  getLang,
} from '../../lib/utilities/parseAssetData';
import filterForBlockType from '../../lib/utilities/blockHandlers';

import ArticleLinksBlock from '../../components/ArticleLinksBlock';

import headings from '../../legacy/containers/Headings';
import visuallyHiddenHeadline from '../../legacy/containers/VisuallyHiddenHeadline';
import gist from '../../legacy/containers/Gist';
import text from '../../legacy/containers/Text';
import ImageWithCaption from '../../components/ImageWithCaption';
import Blocks from '../../legacy/containers/Blocks';
import Timestamp from '../../legacy/containers/ArticleTimestamp';
import ATIAnalytics from '../../components/ATIAnalytics';
import ChartbeatAnalytics from '../../components/ChartbeatAnalytics';
import ComscoreAnalytics from '../../legacy/containers/ComscoreAnalytics';
import SocialEmbedContainer from '../../legacy/containers/SocialEmbed';
import fauxHeadline from '../../legacy/containers/FauxHeadline';
import RelatedTopics from '../../components/RelatedTopics';
import TopicDiscovery from '../../components/TopicDiscovery';
import NielsenAnalytics from '../../legacy/containers/NielsenAnalytics';
import ArticleMetadata from '../../legacy/containers/ArticleMetadata';
import EmbedImages from '../../components/Embeds/EmbedImages';
import EmbedHtml from '../../components/Embeds/EmbedHtml';
import OEmbedLoader from '../../components/Embeds/OEmbed';

import LinkedData from '../../components/LinkedData';
import Byline from '../../components/Byline';

import {
  bylineExtractor,
  categoryName,
  getAuthorTwitterHandle,
} from '../../components/Byline/utilities';

import { ServiceContext } from '../../contexts/ServiceContext';
import { RequestContext } from '../../contexts/RequestContext';
import RelatedContentSection from '../../components/RelatedContentSection';

import SecondaryColumn from './SecondaryColumn';

import styles from './MediaArticlePage.styles';
import { ComponentToRenderProps, TimestampProps } from './types';
import checkIsLiveMedia from './utils/checkIsLiveMedia';

import { isPortraitVideo } from '../../components/MediaLoader/utils/isPortraitVideo';

type AudioVideoComponentProps = {
  blocks: OptimoBlock[];
  isCpsMap: boolean;
  latestMedia: LatestMedia[];
  currentArticleId?: string;
};

const AudioVideoComponent = ({
  blocks,
  isCpsMap,
  latestMedia,
  currentArticleId,
}: AudioVideoComponentProps) => {
  const isPortrait = isPortraitVideo(blocks as MediaBlock[]);
  const [isPlaybackEnded, setIsPlaybackEnded] = useState(false);

  const eventMapping = useMemo<EventMapping>(
    () => ({
      playlistLoaded: () => setIsPlaybackEnded(false),
      pause: event => setIsPlaybackEnded(event.ended === true),
    }),
    [],
  );

  const className = isPortrait ? 'portrait-media-loader' : '';
  const dismissEndScreen = () => setIsPlaybackEnded(false);
  const endScreen =
    isPortrait && isPlaybackEnded ? (
      <PortraitVideoEndScreen
        content={latestMedia}
        currentArticleId={currentArticleId}
        onClose={dismissEndScreen}
      />
    ) : null;

  return (
    <div
      css={({ spacings }: Theme) => [
        `padding-top: ${spacings.TRIPLE}rem`,
        isCpsMap && styles.cafMediaPlayer,
        isPortrait && styles.portraitVideoPlayer,
      ]}
    >
      <MediaLoader
        blocks={blocks as MediaBlock[]}
        className={className}
        eventMapping={isPortrait ? eventMapping : undefined}
        endScreen={endScreen}
      />
    </div>
  );
};

const getAudioVideoComponent =
  (isCpsMap: boolean, latestMedia: LatestMedia[], currentArticleId?: string) =>
  (props: ComponentToRenderProps) => (
    <AudioVideoComponent
      {...props}
      isCpsMap={isCpsMap}
      latestMedia={latestMedia}
      currentArticleId={currentArticleId}
    />
  );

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
  const aboutTags = getAboutTags(pageData) as Tag[];
  const topics = pageData?.metadata?.topics ?? [];
  const blocks = pageData?.content?.model?.blocks ?? [];
  const latestMedia = pageData?.secondaryColumn?.latestMedia ?? [];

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
    audio: getAudioVideoComponent(
      isCpsMap,
      latestMedia,
      getArticleId(pageData),
    ),
    video: getAudioVideoComponent(
      isCpsMap,
      latestMedia,
      getArticleId(pageData),
    ),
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

  // metrics are gated by experimentsForPageMetrics; add map experiment names there when ready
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
