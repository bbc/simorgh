import { use, useState, useEffect, useRef } from 'react';
import clsx from 'clsx';
import { RequestContext } from '#app/contexts/RequestContext';
import useToggle from '#app/hooks/useToggle';
import Heading from '#app/components/Heading';
import Text from '#app/components/Text';
import LiveHeaderMedia from '#app/components/LiveHeaderMedia';
import type { MediaCollection } from '#app/components/MediaLoader/types';
import VisuallyHiddenText from '#app/components/VisuallyHiddenText';
import { ServiceContext } from '#app/contexts/ServiceContext';
import Image from '#app/components/Image';
import isElectionBannerVisible from '#app/components/ElectionBanner/utilities';
import { createIchefSrcSet } from '#app/utilities/imageSrcSets';
import getOriginCode from '#app/lib/utilities/imageSrcHelpers/originCode';
import getLocator from '#app/lib/utilities/imageSrcHelpers/locator';
import type { MetadataTaggings } from '#app/models/types/metadata';
import type { ElectionResults } from '#app/models/types/elections';
import styles from './index.module.scss';
import LiveLabelHeader from './LiveLabelHeader';
import LiveElectionBanner from './LiveElectionBanner';

const Header = ({
  showLiveLabel,
  title,
  description,
  imageUrl,
  imageUrlTemplate,
  imageWidth,
  mediaCollections,
  showSportData,
  taggings,
  electionResults,
}: {
  showLiveLabel: boolean;
  title: string;
  description?: string;
  imageUrl?: string;
  imageUrlTemplate?: string;
  imageWidth?: number;
  mediaCollections?: MediaCollection[] | null;
  showSportData?: boolean;
  taggings?: MetadataTaggings;
  electionResults?: ElectionResults | null;
}) => {
  const imageRef = useRef<HTMLImageElement>(null);
  const [isHeaderImageAlreadyLoaded, setIsHeaderImageAlreadyLoaded] =
    useState(false);

  const [isMediaOpen, setLiveMediaOpen] = useState(false);
  const { isLite } = use(RequestContext);
  const { enabled: electionBannerEnabled } = useToggle(
    'livePageElectionBanner',
  );
  const hasHeaderImage = !!imageUrl && !!imageUrlTemplate && !!imageWidth;
  const hasLiveMediaStream = Boolean(mediaCollections?.length);
  const {
    translations: { sport: { matchSummary = 'Match Summary' } = {} },
    electionBanner,
  } = use(ServiceContext);
  const watchVideoClickHandler = () => {
    setLiveMediaOpen(!isMediaOpen);
  };
  const url = imageUrlTemplate?.split('{width}')[1];

  const originCode = getOriginCode(url);
  const locator = getLocator(url);

  // isLite is checked here (rather than inside isElectionBannerVisible) because this
  // page also needs it to decide its own layout, not just whether to render the banner.
  const shouldShowElectionBanner =
    !isLite &&
    isElectionBannerVisible({
      electionBannerEnabled,
      electionThingIds: electionBanner?.electionThingIds,
      hasElectionResults: Boolean(electionResults),
      taggings,
    }) &&
    !hasLiveMediaStream;

  const hasBannerLiveLabel =
    shouldShowElectionBanner && Boolean(electionResults);
  const isHeaderImage = !isLite && hasHeaderImage && !shouldShowElectionBanner;
  const shouldShowLiveMedia = !isLite && hasLiveMediaStream;
  const isWithImageLayout = isHeaderImage || shouldShowLiveMedia;

  const {
    src: srcWebp,
    primarySrcset,
    primaryMimeType,
    fallbackSrcset,
    fallbackMimeType,
  } = createIchefSrcSet({
    originCode,
    locator,
    originalImageWidth: imageWidth ?? 0,
    srcResolution: 480,
  });

  useEffect(() => {
    const image = imageRef.current;

    setIsHeaderImageAlreadyLoaded(
      Boolean(image?.complete && image.naturalWidth > 0),
    );
  }, [srcWebp, primarySrcset, isHeaderImage, showSportData]);

  const Title = (
    <span
      className={
        isWithImageLayout ? styles.titleWithImage : styles.titleWithoutImage
      }
    >
      {title}
    </span>
  );

  if (shouldShowElectionBanner || showSportData) {
    return (
      <>
        <div className={styles.headerContainer}>
          <div className={styles.backgroundContainer}>
            <div
              className={clsx(
                styles.backgroundColor,
                showSportData && styles.backgroundColorSportData,
                shouldShowElectionBanner &&
                  styles.backgroundColorElectionBanner,
              )}
            />
          </div>
          <div className={styles.contentContainer}>
            <Heading
              size="trafalgar"
              level={1}
              id="content"
              tabIndex={-1}
              className={styles.heading}
            >
              <div
                className={clsx(
                  styles.singleColumnTitleRow,
                  showSportData && styles.sportTitleRow,
                )}
              >
                {showLiveLabel && !hasBannerLiveLabel && (
                  <LiveLabelHeader
                    isHeaderImage={isWithImageLayout}
                    showSportData={showSportData || shouldShowElectionBanner}
                  />
                )}
                <div className={styles.singleColumnTitleText}>{title}</div>
              </div>
            </Heading>
            {showSportData && (
              <VisuallyHiddenText as="h2">{matchSummary}</VisuallyHiddenText>
            )}
          </div>
        </div>
        {shouldShowElectionBanner && (
          <LiveElectionBanner
            results={electionResults}
            showLiveLabel={showLiveLabel}
          />
        )}
      </>
    );
  }

  return (
    <div
      className={clsx(
        styles.headerContainer,
        styles.headerContainerForcedColours,
      )}
    >
      <div className={styles.backgroundContainer}>
        <div className={styles.backgroundColor} />
      </div>
      <div
        className={clsx(
          isWithImageLayout
            ? styles.contentWithImageContainer
            : styles.contentContainer,
          !isMediaOpen && isWithImageLayout && styles.contentWithImageGap,
        )}
      >
        {isHeaderImage ? (
          <div className={isMediaOpen ? styles.hideImage : styles.headerImage}>
            <Image
              alt=""
              src={srcWebp}
              srcSet={primarySrcset || undefined}
              fallbackSrcSet={fallbackSrcset || undefined}
              mediaType={primaryMimeType || undefined}
              fallbackMediaType={fallbackMimeType || undefined}
              sizes="(min-width: 1008px) 660px, 100vw"
              fetchPriority="high"
              preload
              placeholder={!isHeaderImageAlreadyLoaded}
              imageRef={imageRef}
              style={{ display: 'block' }}
            />
          </div>
        ) : null}

        <div
          className={clsx(
            shouldShowLiveMedia && styles.liveMediaAndTextContainer,
            isWithImageLayout && !isMediaOpen && styles.textWrapper,
          )}
        >
          <div
            className={clsx(
              isWithImageLayout
                ? styles.textContainerWithImage
                : styles.textContainerWithoutImage,
              shouldShowLiveMedia && styles.fixedHeight,
              shouldShowLiveMedia && styles.fullWidth,
            )}
          >
            <Heading
              size="trafalgar"
              level={1}
              id="content"
              tabIndex={-1}
              className={styles.heading}
            >
              {showLiveLabel ? (
                <LiveLabelHeader
                  isHeaderImage={isWithImageLayout}
                  showSportData={false}
                >
                  {Title}
                </LiveLabelHeader>
              ) : (
                Title
              )}
            </Heading>
            {description && (
              <Text
                as="p"
                className={clsx(
                  styles.description,
                  showLiveLabel &&
                    !isWithImageLayout &&
                    styles.layoutWithLiveLabelNoImage,
                )}
              >
                {description}
              </Text>
            )}
          </div>
          {shouldShowLiveMedia && (
            <div
              className={clsx(
                styles.liveMedia,
                isMediaOpen && styles.liveMediaOpen,
              )}
            >
              <LiveHeaderMedia
                mediaCollection={mediaCollections ?? null}
                clickCallback={watchVideoClickHandler}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Header;
