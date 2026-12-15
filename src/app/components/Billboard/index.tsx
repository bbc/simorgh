import { use } from 'react';

import Image from '#app/components/Image';
import useClickTrackerHandler from '#app/hooks/useClickTrackerHandler';
import useViewTracker from '#app/hooks/useViewTracker';
import { EventTrackingData } from '#app/lib/analyticsUtils/types';
import { Summary, VISUAL_PROMINENCE } from '#app/models/types/curationData';
import { prepareIchefImage } from '#app/utilities/imageSrcSets';
import { RequestContext } from '../../contexts/RequestContext';
import { ServiceContext } from '../../contexts/ServiceContext';
import Heading from '../Heading';
import LivePulse from '../LivePulse';
import LiveText from '../LiveText';
import MaskedImage from '../MaskedImage';
import Text from '../Text';
import BillboardCurationGrid from './BillboardCurationGrid';
import textStyles from './index.module.scss';
import styles from './index.styles';

type BillboardProminence =
  | typeof VISUAL_PROMINENCE.HIGH
  | typeof VISUAL_PROMINENCE.MAXIMUM
  | string;

interface BillboardProps {
  heading: string;
  description: string;
  link: string;
  image: string;
  altText: string;
  id?: string;
  prominence?: BillboardProminence;
  eventTrackingData?: EventTrackingData;
  showLiveLabel?: boolean;
  summaries?: Summary[];
}

const IMAGE_WIDTH = 800;
const DEFAULT_IMAGE_RES = 480;

export default ({
  heading,
  description,
  link,
  image,
  altText,
  id = 'billboard',
  prominence = VISUAL_PROMINENCE.MAXIMUM,
  showLiveLabel,
  eventTrackingData = { componentName: 'billboard' },
  summaries = [],
}: BillboardProps) => {
  const { translations } = use(ServiceContext);
  const { isLite } = use(RequestContext);
  const showMoreOnThisTitle = translations.moreOnThis;
  const hasPromoItems = summaries.length > 1;
  const isSingleImageLayout = !hasPromoItems;
  const isHighProminence = prominence === VISUAL_PROMINENCE.HIGH;

  const eventTrackingDataWithOptimizelyEvents = {
    ...eventTrackingData,
  };

  const viewTracker = useViewTracker(eventTrackingDataWithOptimizelyEvents);
  const clickTrackerHandler = useClickTrackerHandler(
    eventTrackingDataWithOptimizelyEvents,
  );

  const renderImage = () => {
    if (!isHighProminence) {
      return (
        <MaskedImage
          imageUrl={image.replace('{width}', '240')}
          imageUrlTemplate={image}
          altText={altText}
          imageWidth={IMAGE_WIDTH}
          showPlaceholder={false}
          showVignette={hasPromoItems}
          singleImageLayout={isSingleImageLayout}
        />
      );
    }

    const {
      src: srcWebp,
      primarySrcset,
      primaryMimeType,
      fallbackSrcset,
      fallbackMimeType,
    } = prepareIchefImage({
      imageUrlTemplate: image,
      originalImageWidth: IMAGE_WIDTH,
      srcResolution: DEFAULT_IMAGE_RES,
    });

    return (
      <div css={styles.imageContainer}>
        <Image
          alt={altText}
          src={srcWebp}
          srcSet={primarySrcset || undefined}
          fallbackSrcSet={fallbackSrcset || undefined}
          mediaType={primaryMimeType || undefined}
          fallbackMediaType={fallbackMimeType || undefined}
          sizes="(min-width: 1280px) 660px, (min-width: 1008px) 50vw, 100vw"
          width={800}
          height={533}
          placeholder={false}
          fetchPriority="high"
          preload
        />
      </div>
    );
  };

  return (
    <section role="region" aria-labelledby={id} data-testid={id}>
      <div css={styles.headerContainer} {...viewTracker}>
        <div
          css={[
            styles.backgroundContainer,
            isHighProminence
              ? styles.backgroundPlainBlack
              : styles.backgroundRedGradient,
          ]}
        />
        <div
          css={[
            styles.contentContainer,
            hasPromoItems && styles.contentContainerWithPromos,
          ]}
        >
          <div css={[isHighProminence && styles.highProminenceRow]}>
            {(!isLite || isHighProminence) && renderImage()}
            <div
              css={[
                styles.textContainer,
                isLite && !isHighProminence
                  ? styles.textContainerLite
                  : styles.textContainerWithImage,
                isHighProminence && styles.textContainerHighProminence,
              ]}
            >
              <Heading
                level={2}
                size="paragon"
                className={textStyles.heading}
                css={styles.heading}
                id={id}
              >
                <a href={link} css={styles.link} {...clickTrackerHandler}>
                  {showLiveLabel ? (
                    <div data-testid="billboard-live-label">
                      <LivePulse
                        width="24"
                        height="24"
                        className={textStyles.liveLabelPulse}
                      />
                      <LiveText css={styles.liveLabelText}>
                        <div>{heading}</div>
                      </LiveText>
                    </div>
                  ) : (
                    <div>{heading}</div>
                  )}
                </a>
              </Heading>
              {description && (
                <Text
                  as="p"
                  className={textStyles.description}
                  css={styles.description}
                >
                  {description}
                </Text>
              )}
            </div>
          </div>
          {hasPromoItems && (
            <div css={styles.curationGridSection}>
              {showMoreOnThisTitle && (
                <Heading
                  level={2}
                  size="greatPrimer"
                  className={textStyles.moreOnThisHeading}
                  css={[styles.billboardMoreOnThisHeading]}
                >
                  {showMoreOnThisTitle}
                </Heading>
              )}

              <BillboardCurationGrid
                summaries={summaries.slice(1)}
                eventTrackingData={eventTrackingData}
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
