import { useState, useCallback, use } from 'react';
import { useTheme } from '@emotion/react';
import pathOr from 'ramda/src/pathOr';
import dynamic from 'next/dynamic';
import useToggle from '#hooks/useToggle';
import useMediaQuery from '#hooks/useMediaQuery';
import useScrollDepthTracker from '#hooks/useScrollDepthTracker';
import { GROUP_4_MIN_WIDTH_BP } from '#app/components/ThemeProvider/mediaQueries';
import { singleTextBlock } from '#app/models/blocks';
import { BylineLinkedData } from '#app/components/LinkedData/types';
import OptimizelyPageMetrics from '#app/components/OptimizelyPageMetrics';
import ArticleMetadata from '#app/components/ArticleMetadata';
import { RequestContext } from '#contexts/RequestContext';
import Headings from '#containers/Headings';
import visuallyHiddenHeadline from '#app/components/VisuallyHiddenHeadline';
import gist from '#containers/Gist';
import TextContainer from '#containers/Text';
import Blocks from '#app/components/Blocks';
import Timestamp from '#containers/ArticleTimestamp';
import ComscoreAnalytics from '#app/components/ComscoreAnalytics';
import MediaLoader from '#app/components/MediaLoader';
import { MediaBlock } from '#app/components/MediaLoader/types';
import { PHOTO_GALLERY_PAGE } from '#app/routes/utils/pageTypes';
import PortraitVideoCarousel from '#app/components/PortraitVideoCarousel';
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
} from '#lib/utilities/parseAssetData';
import extractPromoImage from '#lib/utilities/extractPromoImage';
import extractSaveArticleProps from '#app/lib/utilities/extractSaveArticleProps';
import RelatedTopics from '#app/components/RelatedTopics';
import NielsenAnalytics from '#app/components/NielsenAnalytics';
import InlinePodcastPromo from '#containers/PodcastPromo/Inline';
import {
  Article,
  OptimoBlock,
  OptimoBylineBlock,
  OptimoBylineContributorBlock,
} from '#app/models/types/optimo';
import { ComponentExperimentProps } from '#app/models/types/global';
import {
  VISUAL_PROMINENCE,
  VISUAL_STYLE,
} from '#app/models/types/curationData';
import { Translations } from '#app/models/types/translations';
import { Recommendation } from '#app/models/types/onwardJourney';

import ArticleLinksBlock from '#app/components/ArticleLinksBlock';
import ReadTimeArticle from '#app/components/ReadTime';
import ContinueReadingButton, {
  ContinueReadingButtonProps,
} from '#app/components/ContinueReadingButton';
import SaveArticleButton from '#app/components/SaveArticleButton';
import ElectionBanner from '#app/components/ElectionBanner';
import isElectionBannerVisible from '#app/components/ElectionBanner/utilities';
import repositionCountryTopic from '#app/components/TopicDiscovery/RepositionCountryTopic';
import GooglePreferredSource from '#app/components/GooglePreferredSource/GooglePreferredSourceLink';
import GooglePreferredSourceDivider from '#app/components/GooglePreferredSource/GooglePreferredSourceDivider';
import isGoogleReferral from '#app/lib/utilities/isGoogleReferral';
import isLiteArticleOnwardJourneyEnabled from '#app/utilities/isLiteArticleOnwardJourneyEnabled';
import ArticleMessageBanner from './ArticleMessageBanner';
import ImageWithCaption from '../../components/ImageWithCaption';
import AdContainer from '../../components/Ad';
import MostRead from '../../components/MostRead';
import ATIAnalytics from '../../components/ATIAnalytics';
import ChartbeatAnalytics from '../../components/ChartbeatAnalytics';
import LinkedData from '../../components/LinkedData';
import Byline from '../../components/Byline';
import {
  bylineExtractor,
  categoryName,
  getAuthorTwitterHandle,
} from '../../components/Byline/utilities';
import { ServiceContext } from '../../contexts/ServiceContext';
import RelatedContentSection from '../../components/RelatedContentSection';
import TopicDiscovery from '../../components/TopicDiscovery';
import Disclaimer from '../../components/Disclaimer';
import SecondaryColumn from './SecondaryColumn';
import styles from './ArticlePage.styles';
import { ComponentToRenderProps, TimeStampProps } from './types';
import ArticleHeadline from './ArticleHeadline';
import {
  isPortraitVideo,
  isPortraitVideoUnderHeadline,
} from '../../components/MediaLoader/utils/isPortraitVideo';
import LocationBasedTopicOJ from '../../components/LocationBasedTopicOJ';
import OnwardJourneyPlaceholder from '../../components/OnwardJourneyPlaceholder/lazy';
import {
  OnwardJourney,
  useOnwardJourneyRequest,
} from '../../contexts/ArticleOnwardJourneysContext';
import { MostReadData } from '../../components/MostRead/types';
import { getArticleId as getArticleIdFromPath } from '../../routes/utils/constructPageFetchUrl';
import AmpRecommendations from './AmpRecommendations';
import LiteOnwardJourney, {
  LiteOnwardJourneyScripts,
} from './LiteOnwardJourneys';

const SocialEmbedContainer = dynamic(() => import('#containers/SocialEmbed'));
const Recommendations = dynamic(
  () => import('#app/components/Recommendations'),
);
const Curation = dynamic(() => import('#app/components/Curation'));
const EmbedImages = dynamic(
  () => import('../../components/Embeds/EmbedImages'),
);
const EmbedHtml = dynamic(() => import('../../components/Embeds/EmbedHtml'));
const OEmbedLoader = dynamic(() => import('../../components/Embeds/OEmbed'));
const UnsupportedEmbed = dynamic(
  () => import('../../components/Embeds/UnsupportedEmbed'),
);
const Uploader = dynamic(() => import('../../components/Embeds/Uploader'));

const getImageComponent =
  (preloadLeadImageToggle: boolean) => (props: ComponentToRenderProps) => (
    <ImageWithCaption
      {...props}
      sizes="(min-width: 1008px) 760px, 100vw"
      shouldPreload={preloadLeadImageToggle}
    />
  );

const getTimestampComponent =
  (
    hasByline: boolean,
    bylineContribBlocks: OptimoBylineContributorBlock[],
    firstPublished: string,
    lastPublished: string,
    readTimeValue: number | undefined,
    readTimeTranslations: Translations['readTime'],
    articlePageData: Article,
    isAmp: boolean,
    isApp: boolean,
    isLite: boolean,
    isGoogleReferralTraffic: boolean,
    googlePreferredSourceEnabled: boolean,
    showSaveArticleButton: boolean,
  ) =>
  (props: ComponentToRenderProps & TimeStampProps) => {
    const shouldDisplayReadTime = !!(readTimeTranslations && readTimeValue);

    return (
      <>
        {hasByline ? (
          <Byline blocks={bylineContribBlocks}>
            <Timestamp
              firstPublished={new Date(firstPublished).getTime()}
              lastPublished={new Date(lastPublished).getTime()}
              popOut={false}
              hasReadTime={shouldDisplayReadTime}
            />
            {shouldDisplayReadTime && (
              <ReadTimeArticle readTimeValue={readTimeValue} />
            )}
          </Byline>
        ) : (
          <>
            <Timestamp
              {...props}
              popOut={false}
              hasReadTime={shouldDisplayReadTime}
            />
            {shouldDisplayReadTime && (
              <ReadTimeArticle readTimeValue={readTimeValue} />
            )}
          </>
        )}
        {!isAmp && !isLite && !isApp && (
          <GooglePreferredSource
            isGoogleReferralTraffic={isGoogleReferralTraffic}
            googlePreferredSourceEnabled={googlePreferredSourceEnabled}
          />
        )}
        {showSaveArticleButton && (
          <SaveArticleButton
            saveArticlePageData={extractSaveArticleProps(articlePageData)}
          />
        )}
        {!isAmp && !isLite && !isApp && (
          <GooglePreferredSourceDivider
            isGoogleReferralTraffic={isGoogleReferralTraffic}
            googlePreferredSourceEnabled={googlePreferredSourceEnabled}
          />
        )}
      </>
    );
  };

const getMpuComponent =
  (allowAdvertising: boolean) => (props: ComponentToRenderProps) =>
    allowAdvertising ? <AdContainer {...props} slotType="mpu" /> : null;

type RawImageModel = {
  width: number;
  height: number;
  locator: string;
  originCode: string;
  copyrightHolder: string;
};

const isRawImageBlock = (
  block: OptimoBlock,
): block is OptimoBlock & { model: RawImageModel } =>
  block.type === 'rawImage' &&
  'locator' in block.model &&
  'originCode' in block.model &&
  'width' in block.model &&
  'height' in block.model &&
  'copyrightHolder' in block.model;

const getRecommendationImage = (item: MostReadData['items'][number]) => {
  if (item.indexImage) {
    const {
      width,
      height,
      altText,
      originCode,
      locator: indexImageLocator,
      path,
      copyrightHolder = '',
    } = item.indexImage;
    const [pathOriginCode, ...pathLocator] =
      path?.split('/').filter(Boolean) ?? [];
    const locator = indexImageLocator ?? pathLocator.join('/');
    const resolvedOriginCode = originCode ?? pathOriginCode;

    if (resolvedOriginCode && locator) {
      return {
        width,
        height,
        altText: altText === item.title ? '' : altText,
        originCode: resolvedOriginCode,
        locator,
        copyrightHolder,
      };
    }
  }

  const promoImageBlocks =
    item.images?.defaultPromoImage?.blocks?.filter(isRawImageBlock) ?? [];
  const rawImage = promoImageBlocks[0];
  const altTextBlock = item.images?.defaultPromoImage?.blocks?.find(
    block => block.type === 'altText',
  );
  const altText = pathOr<string>(
    '',
    ['model', 'blocks', 0, 'model', 'blocks', 0, 'model', 'text'],
    altTextBlock,
  );

  if (!rawImage || !altText) return undefined;

  return {
    ...rawImage.model,
    altText: altText === item.title ? '' : altText,
  };
};

export const getRecommendationsFromMostRead = ({
  mostRead,
  articleId,
}: {
  mostRead?: MostReadData;
  articleId?: string;
}): Recommendation[] => {
  const articleIdParts = articleId?.split(':');
  const currentArticleId = articleIdParts?.[articleIdParts.length - 1];

  return (
    mostRead?.items
      ?.filter(({ id }) => {
        const itemIdParts = id.split(':');
        return itemIdParts[itemIdParts.length - 1] !== currentArticleId;
      })
      .slice(0, 4)
      .map(item => {
        const image = getRecommendationImage(item);

        return {
          id: item.id,
          title: item.title,
          href: item.href,
          ...(image && { image }),
        };
      }) ?? []
  );
};

const RecommendationsBlock = ({
  data,
  onwardJourney,
  experimentProps,
}: {
  data?: Recommendation[];
  onwardJourney?: OnwardJourney;
  experimentProps?: ComponentExperimentProps;
}) => {
  const onwardJourneyContext = useOnwardJourneyRequest();
  const { isAmp, isLite, pathname } = use(RequestContext);
  const { mostRead } = use(ServiceContext);
  const { enabled } = useToggle('midArticleOnwardJourney');
  const { enabled: clientSideOjsEnabled } = useToggle('clientSideOjs');
  const ampArticleId = pathname ? getArticleIdFromPath(pathname) : undefined;
  const recommendations =
    data ??
    (onwardJourney === 'mostRead'
      ? getRecommendationsFromMostRead({
          mostRead: onwardJourneyContext?.article?.mostRead,
          articleId: onwardJourneyContext?.article?.metadata.id,
        })
      : []);

  if (!enabled || !mostRead?.hasMostRead) return null;

  if (isAmp && onwardJourney === 'mostRead' && ampArticleId) {
    return <AmpRecommendations articleId={ampArticleId} />;
  }

  if (
    isLite &&
    clientSideOjsEnabled &&
    onwardJourney === 'mostRead' &&
    ampArticleId
  ) {
    return (
      <LiteOnwardJourney kind="recommendations" articleId={ampArticleId} />
    );
  }

  if (
    onwardJourney === 'mostRead' &&
    recommendations.length === 0 &&
    onwardJourneyContext?.isEnabled
  ) {
    return <OnwardJourneyPlaceholder onwardJourney="mostRead" />;
  }

  if (!recommendations.length) return null;

  return (
    <Recommendations
      data={recommendations}
      {...(experimentProps && { experimentProps })}
    />
  );
};

const DisclaimerWithPaddingOverride = (props: ComponentToRenderProps) => (
  <Disclaimer {...props} increasePaddingOnDesktop={false} />
);

const getPodcastPromoComponent = (podcastPromoEnabled: boolean) => () =>
  podcastPromoEnabled ? <InlinePodcastPromo /> : null;

const getHeadlineComponent = (props: ComponentToRenderProps) => (
  <ArticleHeadline {...props} />
);

const ArticleBodyText = (props: ComponentToRenderProps) => (
  <TextContainer {...props} isArticleBody />
);

const getVideoComponent =
  (translations: Translations, pageBlocks: OptimoBlock[]) =>
  (props: ComponentToRenderProps) => {
    const { blocks } = props;

    const title = translations.media.watchMoments;

    const showTitle =
      isPortraitVideo(blocks as MediaBlock[]) &&
      title &&
      !isPortraitVideoUnderHeadline(pageBlocks, blocks as MediaBlock[]);

    return (
      <>
        {showTitle && <strong css={styles.portraitVideoTitle}>{title}</strong>}
        <MediaLoader blocks={blocks as MediaBlock[]} />
      </>
    );
  };

const getContinueReadingButton =
  ({
    showAllContent,
    setShowAllContent,
    experimentProps,
  }: ContinueReadingButtonProps) =>
  () => (
    <ContinueReadingButton
      showAllContent={showAllContent}
      setShowAllContent={setShowAllContent}
      experimentProps={experimentProps}
    />
  );

const ArticlePage = ({ pageData }: { pageData: Article }) => {
  const [showAllContent, setShowAllContent] = useState(false);
  const [isDesktopViewport, setIsDesktopViewport] = useState(false);
  const { isApp, isAmp, isLite, pageType, pathname } = use(RequestContext);

  const {
    articleAuthor,
    electionBanner,
    isTrustProjectParticipant,
    showRelatedTopics,
    translations,
    mostRead: serviceMostRead,
  } = use(ServiceContext);

  // Track when viewport enters GROUP_4_MIN_WIDTH (1008px+) where button is hidden
  const handleDesktopMediaQueryChange = useCallback(mediaQueryList => {
    setIsDesktopViewport(mediaQueryList.matches);
  }, []);

  useMediaQuery(
    `(min-width: ${GROUP_4_MIN_WIDTH_BP}rem)`,
    handleDesktopMediaQueryChange,
  );

  const { enabled: preloadLeadImageToggle } = useToggle('preloadLeadImage');
  const { enabled: continueReadingButtonToggle } = useToggle(
    'continueReadingButton',
  );
  const { enabled: topicDiscoveryEnabled } = useToggle('topicDiscovery');
  const { enabled: googlePreferredSourceEnabled } = useToggle(
    'googlePreferredSource',
  );
  const { enabled: electionBannerEnabled } = useToggle('electionBanner');

  const isGoogleReferralTraffic = isGoogleReferral();

  const {
    palette: { GREY_2 },
  } = useTheme();

  const allowAdvertising = pageData?.metadata?.allowAdvertising ?? false;
  const adcampaign = pageData?.metadata?.adCampaignKeyword;

  const { mostRead: mostReadInitialData } = pageData;

  const { enabled: podcastPromoEnabled } = useToggle('podcastPromo');
  const { enabled: articlePortraitVideoEnabled } = useToggle(
    'articlePortraitVideo',
  );
  const { enabled: articleVideoCurationEnabled } = useToggle(
    'articleVideoCuration',
  );
  const { enabled: countryCurationEnabled } = useToggle(
    'locationTopicCuration',
  );
  const { enabled: mostReadEnabled } = useToggle('mostRead');
  const { enabled: clientSideOjsEnabled } = useToggle('clientSideOjs');
  const onwardJourneyContext = useOnwardJourneyRequest();
  const liteArticleId = pathname ? getArticleIdFromPath(pathname) : undefined;
  const useLiteOnwardJourneys = isLiteArticleOnwardJourneyEnabled({
    enabled: clientSideOjsEnabled,
    isAmp,
    isApp,
    isLite,
    pathname,
    articleType: pageData?.metadata?.type,
  });

  const headline = getHeadline(pageData) ?? '';
  const description = getSummary(pageData) || getHeadline(pageData);
  const firstPublished = getFirstPublished(pageData);
  const lastPublished = getLastPublished(pageData);
  const aboutTags = getAboutTags(pageData);
  const topics = pageData?.metadata?.topics ?? [];
  const blocks = pageData?.content?.model?.blocks ?? [];
  const mediaCurationContent = pageData?.secondaryColumn?.mediaCuration;
  const startsWithHeading = blocks?.[0]?.type === 'headline' || false;

  const countryTopicToReorder = pageData?.countryTopicIdToReorder ?? null;

  const topicDiscoveryTopics = repositionCountryTopic(
    topics,
    countryTopicToReorder,
  );

  const bylineBlock = blocks.find(
    (block): block is OptimoBylineBlock =>
      block.type === 'byline' || block.type === 'subByline',
  );

  const bylineContribBlocks = bylineBlock?.model?.blocks || [];

  const bylineLinkedData = bylineExtractor({
    blocks: bylineContribBlocks,
    pageType,
  }) as BylineLinkedData[];

  const hasByline = bylineLinkedData.length > 0;

  const articleAuthorTwitterHandle = hasByline
    ? getAuthorTwitterHandle(blocks)
    : null;

  const readTimeValue = pageData?.metadata?.stats?.readTime;

  const taggings = pageData?.metadata?.passport?.taggings ?? [];
  const formats = pageData?.metadata?.passport?.predicates?.formats ?? [];

  const shouldShowElectionBanner = isElectionBannerVisible({
    aboutTags,
    electionBannerEnabled,
    electionThingIds: electionBanner?.electionThingIds,
    taggings,
  });

  const isPGL = pageData?.metadata?.type === PHOTO_GALLERY_PAGE;
  const isTC2Asset = pageData?.metadata?.analyticsLabels?.contentId
    ?.split(':')
    ?.includes('topcat');

  const showCountryCuration = Boolean(
    !isAmp &&
    !isLite &&
    !isApp &&
    countryCurationEnabled &&
    pageData?.countryCuration?.summaries?.length,
  );

  const showPortraitVideoCarousel = Boolean(
    pageData?.portraitVideoItems?.portraitVideo?.blocks?.length &&
    articlePortraitVideoEnabled,
  );

  const portraitVideoCarouselTitle =
    pageData?.portraitVideoItems?.title ?? translations.media.watch;

  const portraitVideoCarouselProps = {
    title: portraitVideoCarouselTitle,
    blocks: pageData?.portraitVideoItems?.portraitVideo?.blocks ?? [],
    eventTrackingData: {
      componentName: 'portrait-video-carousel-article',
      groupTracker: { name: portraitVideoCarouselTitle },
    },
    backgroundColor: 'rgba(246, 246, 246, 0.75)',
  };

  const hasContinueReadingBlock = blocks.some(
    block => block.type === 'continueReading',
  );

  const showContinueReadingButton = Boolean(
    !isAmp &&
    !isLite &&
    !isApp &&
    hasContinueReadingBlock &&
    continueReadingButtonToggle,
  );

  // Extract block types
  // Check if block types include embeds
  const articleEmbedTypes = ['embedHtml', 'oEmbed'];

  const hasEmbeds = blocks.some(block =>
    articleEmbedTypes.includes(block.type),
  );

  // On desktop (GROUP_4+), all content is visible, so enable scroll tracking immediately
  // On mobile/tablet, only enable tracking when button is clicked and content is expanded
  const scrollDepthEnabled =
    !hasEmbeds &&
    (isDesktopViewport || !showContinueReadingButton || showAllContent);
  const scrollDepthRef = useScrollDepthTracker(
    'article-scroll-depth',
    scrollDepthEnabled,
  );

  const promoImageBlocks =
    pageData?.promo?.images?.defaultPromoImage?.blocks ?? [];

  const { altText: promoImageAltText, rawBlock: promoImageRawBlock } =
    extractPromoImage(promoImageBlocks);

  const promoImage = (
    promoImageRawBlock?.model as { locator?: string } | undefined
  )?.locator;

  const componentsToRender = {
    visuallyHiddenHeadline,
    headline: getHeadlineComponent,
    subheadline: Headings,
    audio: MediaLoader,
    video: getVideoComponent(translations, blocks),
    text: ArticleBodyText,
    image: getImageComponent(preloadLeadImageToggle),
    timestamp: getTimestampComponent(
      hasByline,
      bylineContribBlocks,
      firstPublished,
      lastPublished,
      readTimeValue,
      translations.readTime,
      pageData,
      isAmp,
      isApp,
      isLite,
      isGoogleReferralTraffic,
      googlePreferredSourceEnabled,
      !isTC2Asset,
    ),
    social: SocialEmbedContainer,
    embed: UnsupportedEmbed,
    embedHtml: EmbedHtml,
    oEmbed: OEmbedLoader,
    embedImages: EmbedImages,
    embedUploader: Uploader,
    group: gist,
    links: ArticleLinksBlock,
    mpu: getMpuComponent(allowAdvertising),
    wsoj: RecommendationsBlock,
    disclaimer: DisclaimerWithPaddingOverride,
    podcastPromo: getPodcastPromoComponent(podcastPromoEnabled),
    ...(showContinueReadingButton && {
      continueReading: getContinueReadingButton({
        showAllContent,
        setShowAllContent,
      }),
    }),
  };

  const visuallyHiddenBlock = {
    id: null,
    model: { blocks: [singleTextBlock(headline)] },
    type: 'visuallyHiddenHeadline',
  };

  const articleBlocks = startsWithHeading
    ? blocks
    : [visuallyHiddenBlock, ...blocks];

  const authors = bylineLinkedData?.map(data => data?.authorName).join(',');

  const showTopicDiscovery =
    topicDiscoveryEnabled && !isAmp && !isLite && !isApp;

  const showRelatedTopicsComponent = Boolean(
    showRelatedTopics && topics.length > 0 && !showTopicDiscovery,
  );

  const showMediaCuration = Boolean(
    !isAmp &&
    !isLite &&
    !isApp &&
    !isPGL &&
    mediaCurationContent?.summaries?.length &&
    articleVideoCurationEnabled,
  );

  const shouldApplyCollapsedArticleSpacing =
    showContinueReadingButton && !showAllContent;

  return (
    <div css={styles.pageWrapper}>
      {useLiteOnwardJourneys && <LiteOnwardJourneyScripts />}
      <ATIAnalytics />
      <ChartbeatAnalytics
        sectionName={pageData?.relatedContent?.section?.name}
        title={headline}
        authors={authors}
      />
      <ComscoreAnalytics />
      <NielsenAnalytics />
      <ArticleMetadata
        articleId={getArticleId(pageData)}
        title={headline}
        author={articleAuthor}
        twitterHandle={articleAuthorTwitterHandle}
        firstPublished={firstPublished}
        lastPublished={lastPublished}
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
          !isPGL
            ? categoryName(isTrustProjectParticipant, taggings, formats)
            : 'Article'
        }
        seoTitle={headline}
        headline={headline}
        description={description}
        datePublished={firstPublished}
        dateModified={lastPublished}
        aboutTags={aboutTags}
        imageLocator={promoImage}
      />
      {allowAdvertising && (
        <AdContainer slotType="leaderboard" adcampaign={adcampaign} />
      )}
      {shouldShowElectionBanner && <ElectionBanner aboutTags={aboutTags} />}
      <ArticleMessageBanner aboutTags={aboutTags} taggings={taggings} />
      <div css={styles.grid}>
        <div
          css={[
            !isPGL ? styles.primaryColumn : styles.pglColumn,
            shouldApplyCollapsedArticleSpacing && styles.collapsedArticleColumn,
          ]}
        >
          <main
            css={[
              styles.mainContent,
              shouldApplyCollapsedArticleSpacing && styles.collapsedMainContent,
            ]}
            role="main"
            ref={scrollDepthRef}
          >
            <Blocks
              blocks={articleBlocks}
              componentsToRender={componentsToRender}
            />
            <OptimizelyPageMetrics trackPageComplete />
          </main>
          <OptimizelyPageMetrics trackPageDepth />
          {showTopicDiscovery && (
            <TopicDiscovery
              css={[
                ...(showContinueReadingButton
                  ? [!showAllContent && styles.hideTopicDiscovery]
                  : []),
              ]}
              topics={topicDiscoveryTopics}
            />
          )}
          {showRelatedTopicsComponent && (
            <RelatedTopics
              css={[
                styles.relatedTopics,
                ...(showContinueReadingButton
                  ? [!showAllContent && styles.hideRelatedTopics]
                  : []),
              ]}
              topics={topics}
              mobileDivider={false}
            />
          )}
          {showCountryCuration ? (
            <LocationBasedTopicOJ pageData={pageData} />
          ) : (
            countryCurationEnabled &&
            onwardJourneyContext?.isEnabled && (
              <OnwardJourneyPlaceholder onwardJourney="countryCuration" />
            )
          )}
          {showPortraitVideoCarousel && (
            <PortraitVideoCarousel
              {...portraitVideoCarouselProps}
              css={styles.portraitVideoCarousel}
            />
          )}
          {!showPortraitVideoCarousel &&
            articlePortraitVideoEnabled &&
            onwardJourneyContext?.isEnabled && (
              <OnwardJourneyPlaceholder onwardJourney="portraitVideo" />
            )}
          <RelatedContentSection content={blocks} />
          {showMediaCuration && (
            <div css={styles.mediaCurationRow}>
              <div data-testid="media-curation">
                <Curation
                  visualStyle={VISUAL_STYLE.FEED}
                  visualProminence={VISUAL_PROMINENCE.NORMAL}
                  summaries={mediaCurationContent?.summaries}
                  title={mediaCurationContent?.title}
                  position={mediaCurationContent?.position || 0}
                  curationId={mediaCurationContent?.curationId}
                  curationLength={1}
                  link={mediaCurationContent?.link}
                  curationContentType="video"
                  pageType={pageType}
                />
              </div>
            </div>
          )}
          {!showMediaCuration &&
            articleVideoCurationEnabled &&
            onwardJourneyContext?.isEnabled && (
              <OnwardJourneyPlaceholder onwardJourney="videoCuration" />
            )}
        </div>

        {!isApp && !isPGL && <SecondaryColumn pageData={pageData} />}
      </div>

      {!isApp && !isPGL && (
        <>
          {!useLiteOnwardJourneys && (
            <MostRead
              css={styles.mostReadSection}
              data={mostReadInitialData}
              columnLayout="twoColumn"
              size="default"
              headingBackgroundColour={GREY_2}
              mobileDivider={showRelatedTopicsComponent}
            />
          )}
          {useLiteOnwardJourneys &&
            mostReadEnabled &&
            serviceMostRead?.hasMostRead &&
            liteArticleId && (
              <LiteOnwardJourney kind="mostRead" articleId={liteArticleId} />
            )}
          {!mostReadInitialData &&
            mostReadEnabled &&
            onwardJourneyContext?.isEnabled && (
              <OnwardJourneyPlaceholder onwardJourney="mostRead" />
            )}
        </>
      )}
    </div>
  );
};

export default ArticlePage;
