import { use, useState } from 'react';
import is from 'ramda/src/is';
import clsx from 'clsx';
import ComscoreAnalytics from '#app/components/ComscoreAnalytics';
import OnDemandHeading from '#app/components/OnDemandHeading';
import OnDemandParagraph from '#app/components/OnDemandParagraph';
import EpisodeImage from '#app/components/OnDemandImage';
import RadioScheduleContainer from '#containers/RadioSchedule';
import RecentAudioEpisodes from '#containers/EpisodeList/RecentAudioEpisodes';
import FooterTimestamp from '#app/components/OnDemandFooterTimestamp';
import PodcastExternalLinks from '#app/components/PodcastExternalLinks';
import MediaLoader from '#app/components/MediaLoader';
import ATIAnalytics from '#app/components/ATIAnalytics';
import ChartbeatAnalytics from '#app/components/ChartbeatAnalytics';
import MetadataContainer from '#app/components/Metadata';
import LinkedData from '#app/components/LinkedData';
import EpisodeDescriptionFormatter from '#app/components/EpisodeDescriptionFormatter';
import getOnDemandAudioLinkedData from '#nextjs/pages/[service]/onDemandAudio/getOnDemandAudioLinkedData';
import { ServiceContext } from '#app/contexts/ServiceContext';
import { RequestContext } from '#app/contexts/RequestContext';
import { ContentType } from '#app/components/ChartbeatAnalytics/types';
import ContinueReadingButton from '#app/components/ContinueReadingButton';
import styles from './OnDemandAudioLayout.module.scss';
import { OnDemandAudioProps } from './types';

const SKIP_LINK_ANCHOR_ID = 'content';

const OnDemandAudioPage = ({
  pageData,
  mediaIsAvailable,
  MediaError,
}: OnDemandAudioProps) => {
  const idAttr = SKIP_LINK_ANCHOR_ID;
  const {
    isPodcast,
    language,
    brandTitle,
    headline,
    summary,
    shortSynopsis,
    longSynopsis,
    masterBrand,
    releaseDateTimeStamp,
    imageUrl,
    imageAltText,
    promoBrandTitle,
    promoSeriesTitle,
    brandShortSynopsis,
    brandMediumSynopsis,
    brandLongSynopsis,
    durationISO8601,
    thumbnailImageUrl,
    radioScheduleData,
    recentEpisodes,
    brandId,
    episodeTitle,
    externalLinks,
  } = pageData;

  const PLAYER_ID = 'on-demand-audio-player';

  const pageType = pageData?.metadata?.type;

  const { serviceName } = use(ServiceContext);
  const { isLite, pathname, canonicalNonUkLink } = use(RequestContext);

  const {
    isPodcastEpisodePage,
    isPodcastBrandPage,
    linkedDataEntities,
    mainEntityId,
    metadataTitle,
    metadataDescription,
    brandDescription,
  } = getOnDemandAudioLinkedData({
    pathname,
    canonicalNonUkLink,
    serviceName,
    isPodcast,
    mediaIsAvailable,
    mediaBlocks: pageData.mediaBlocks,
    brandTitle,
    headline,
    episodeTitle,
    summary,
    promoBrandTitle,
    promoSeriesTitle,
    brandShortSynopsis,
    brandMediumSynopsis,
    brandLongSynopsis,
    thumbnailImageUrl,
    durationISO8601,
    releaseDateTimeStamp,
    externalLinks,
    recentEpisodes,
  });

  const hasRecentEpisodes = recentEpisodes && Boolean(recentEpisodes.length);

  const imageHeight = isPodcastEpisodePage ? 675 : 400;
  const imageWidth = isPodcastEpisodePage ? 1200 : 400;
  const image = `https://${imageUrl?.replace('$recipe', `${imageWidth}x${imageHeight}`)}`;
  const metadataImageProps = is(String, imageUrl)
    ? {
        image,
        imageWidth,
        imageHeight,
      }
    : {};

  const [showAllContent, setShowAllContent] = useState(false);

  const displayText =
    isPodcastEpisodePage && longSynopsis ? longSynopsis : summary;

  const summaryIsShort = Boolean(displayText === shortSynopsis);

  const shouldShowContinueReadingButton =
    isPodcast && !isLite && !summaryIsShort;

  const isSummaryCollapsed = shouldShowContinueReadingButton && !showAllContent;

  return (
    <>
      <ATIAnalytics />
      <ChartbeatAnalytics
        mediaPageType={isPodcast ? 'Podcasts' : 'Radio'}
        title={headline}
        contentType={
          pageData?.metadata?.atiAnalytics?.contentType as ContentType
        }
      />
      <ComscoreAnalytics />
      <MetadataContainer
        openGraphType="website"
        lang={language}
        title={metadataTitle}
        description={metadataDescription}
        {...metadataImageProps}
        hasAmpPage={false}
      />
      <div className={styles.grid}>
        <div className={styles.contentWrapper}>
          <main role="main">
            <div className={styles.flexWrapper}>
              <div className={clsx(styles.text, isLite && styles.textLite)}>
                <OnDemandHeading
                  idAttr={idAttr}
                  brandTitle={brandTitle}
                  episodeTitle={episodeTitle}
                  releaseDateTimeStamp={releaseDateTimeStamp}
                  headingVariant="radio"
                />
                {episodeTitle && (
                  <div className={styles.footerTimeStampWrapper}>
                    <FooterTimestamp
                      releaseDateTimeStamp={releaseDateTimeStamp}
                    />
                  </div>
                )}
                {mediaIsAvailable && (
                  <MediaLoader
                    blocks={pageData?.mediaBlocks}
                    uniqueId={PLAYER_ID}
                  />
                )}
              </div>
              <EpisodeImage
                imageUrl={imageUrl}
                alt={imageAltText}
                className={clsx('imageStyles', styles.image)}
                isPodcastEpisodePage
              />
            </div>
            {!mediaIsAvailable && (
              //  @ts-expect-error allow rendering of MediaError component when media is not available
              <MediaError skin="audio" />
            )}
            <div
              className={
                isSummaryCollapsed
                  ? styles.collapsedSummary
                  : styles.expandedSummary
              }
            >
              {isPodcastEpisodePage ? (
                <EpisodeDescriptionFormatter
                  text={displayText}
                  data-testid="synopsis"
                  playerId={mediaIsAvailable && !isLite ? PLAYER_ID : undefined}
                  eventTrackingData={{
                    componentName: 'podcast-chapter-timestamp',
                  }}
                />
              ) : (
                <OnDemandParagraph testid="summary" text={summary} />
              )}
            </div>
            {shouldShowContinueReadingButton && (
              <ContinueReadingButton
                className={styles.podcastContinueReadingButton}
                showAllContent={showAllContent}
                setShowAllContent={setShowAllContent}
              />
            )}

            <LinkedData
              type="WebPage"
              seoTitle={metadataTitle}
              description={isPodcastBrandPage ? brandDescription : undefined}
              entities={linkedDataEntities}
              mainEntityId={mainEntityId}
              {...(!isPodcastBrandPage &&
                isPodcastEpisodePage &&
                metadataImageProps && {
                  metadataImageProps,
                })}
            />
          </main>

          {isPodcast && (
            <div className={styles.aside}>
              <PodcastExternalLinks
                links={externalLinks}
                brandTitle={brandTitle}
              />
            </div>
          )}
          {hasRecentEpisodes && (
            <div className={styles.aside}>
              <RecentAudioEpisodes
                masterBrand={masterBrand}
                episodes={recentEpisodes}
                brandId={brandId}
                pageType={pageType}
              />
            </div>
          )}
        </div>
      </div>
      {radioScheduleData && (
        <RadioScheduleContainer
          initialData={radioScheduleData}
          toggleName="onDemandRadioSchedule"
          eventTrackingData={{ componentName: 'radio-schedule' }}
        />
      )}
    </>
  );
};

export default OnDemandAudioPage;
