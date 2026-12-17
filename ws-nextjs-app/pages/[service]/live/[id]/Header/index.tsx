import { use, useState, useEffect, useRef } from 'react';
import { RequestContext } from '#app/contexts/RequestContext';
import useToggle from '#app/hooks/useToggle';
import Heading from '#app/components/Heading';
import Text from '#app/components/Text';
import LiveHeaderMedia from '#app/components/LiveHeaderMedia';
import { MediaCollection } from '#app/components/MediaLoader/types';
import VisuallyHiddenText from '#app/components/VisuallyHiddenText';
import { ServiceContext } from '#app/contexts/ServiceContext';
import Image from '#app/components/Image';
import isElectionBannerVisible from '#app/components/ElectionBanner/utilities';
import { createIchefSrcSet } from '#app/utilities/imageSrcSets';
import getOriginCode from '#app/lib/utilities/imageSrcHelpers/originCode';
import getLocator from '#app/lib/utilities/imageSrcHelpers/locator';
import { MetadataTaggings } from '#app/models/types/metadata';
import { ElectionResults } from '#app/models/types/elections';
import styles from './styles';
import textStyles from './index.module.scss';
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
      css={isWithImageLayout ? styles.titleWithImage : styles.titleWithoutImage}
    >
      {title}
    </span>
  );

  if (shouldShowElectionBanner || showSportData) {
    return (
      <>
        <div css={styles.headerContainer}>
          <div css={styles.backgroundContainer}>
            <div
              css={[
                styles.backgroundColor,
                showSportData && styles.backgroundColorSportData,
                shouldShowElectionBanner &&
                  styles.backgroundColorElectionBanner,
              ]}
            />
          </div>
          <div css={styles.contentContainer}>
            <Heading
              size="trafalgar"
              level={1}
              id="content"
              tabIndex={-1}
              className={textStyles.heading}
            >
              <div
                css={[
                  styles.singleColumnTitleRow,
                  showSportData && styles.sportTitleRow,
                ]}
              >
                {showLiveLabel && !hasBannerLiveLabel && (
                  <LiveLabelHeader
                    isHeaderImage={isWithImageLayout}
                    showSportData={showSportData || shouldShowElectionBanner}
                  />
                )}
                <div css={styles.singleColumnTitleText}>{title}</div>
              </div>
            </Heading>
            {showSportData && (
              <VisuallyHiddenText as="h2">{matchSummary}</VisuallyHiddenText>
            )}
          </div>
        </div>
        {shouldShowElectionBanner && (
          <LiveElectionBanner results={electionResults} />
        )}
      </>
    );
  }

  return (
    <div css={[styles.headerContainer, styles.headerContainerForcedColours]}>
      <div css={styles.backgroundContainer}>
        <div css={styles.backgroundColor} />
      </div>
      <div
        css={[
          isWithImageLayout
            ? styles.contentWithImageContainer
            : styles.contentContainer,
          !isMediaOpen && isWithImageLayout && { gap: '2rem' },
        ]}
      >
        {isHeaderImage ? (
          <div css={[isMediaOpen ? styles.hideImage : styles.headerImage]}>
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
          css={[
            shouldShowLiveMedia && styles.liveMediaAndTextContainer,
            isWithImageLayout && !isMediaOpen && styles.textWrapper,
          ]}
        >
          <div
            css={[
              isWithImageLayout
                ? styles.textContainerWithImage
                : styles.textContainerWithoutImage,
              shouldShowLiveMedia && [styles.fixedHeight, { width: '100%' }],
            ]}
          >
            <Heading
              size="trafalgar"
              level={1}
              id="content"
              tabIndex={-1}
              className={textStyles.heading}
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
                className={textStyles.description}
                css={[
                  styles.description,
                  showLiveLabel &&
                    !isWithImageLayout &&
                    styles.layoutWithLiveLabelNoImage,
                ]}
              >
                {description}
              </Text>
            )}
          </div>
          {shouldShowLiveMedia && (
            <div css={[styles.liveMedia, isMediaOpen && styles.liveMediaOpen]}>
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
