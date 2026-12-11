import { use } from 'react';

import { useTheme } from '@emotion/react';
import clsx from 'clsx';

import { RequestContext } from '#app/contexts/RequestContext';
import useOptimizelyVariation, {
  ExperimentType,
} from '#app/hooks/useOptimizelyVariation';
import useViewTracker from '#app/hooks/useViewTracker';
import { EventTrackingData } from '#app/lib/analyticsUtils/types';
import { HOME_PAGE } from '#app/routes/utils/pageTypes';
import {
  createResponsiveSrcSet,
  MULTILINE_SRCSET_SEPARATOR,
  removeMediaQueryPrefix,
} from '#app/utilities/imageSrcSets';
import CallToActionLink from '../CallToActionLink';
import Image from '../Image';
import Paragraph from '../Paragraph';
import layoutStyles from './index.module.scss';
import styles from './index.styles';

// TODO(WS-3530): Remove the service exclusions after the message banner experiment ends on 23 December 2026.
const DESKTOP_LARGER_IMAGE_LAYOUT_EXCLUDED_SERVICES = [
  'hausa',
  'urdu',
  'arabic',
  'russian',
  'gahuza',
];

interface MessageBannerProps {
  description?: string;
  link: string;
  linkText: string;
  image?: string;
  eventTrackingData?: EventTrackingData;
  children?: React.ReactNode;
}
const MessageBanner = ({
  description,
  link,
  linkText,
  image,
  children,
  eventTrackingData,
}: MessageBannerProps) => {
  const { pageType, service, isLite } = use(RequestContext);

  const { mq: themeMq } = useTheme();

  const hasDesktopImageLayout =
    Boolean(image) &&
    !isLite &&
    !DESKTOP_LARGER_IMAGE_LAYOUT_EXCLUDED_SERVICES.includes(service);

  let shouldEnableGlow = false;
  let optimizelyAttributes = {};
  if (pageType === HOME_PAGE) {
    const experimentName = 'newswb_ws_message_banner_cta_glow';
    // pageType is a constant throughout this component's lifecycle, so this condition is guaranteed to be a constant.
    // biome-ignore lint/correctness/useHookAtTopLevel: The page type does not change during this component's lifecycle.
    const variant = useOptimizelyVariation({
      experimentName,
      experimentType: ExperimentType.CLIENT_SIDE,
    });

    shouldEnableGlow = variant === 'variant';
    optimizelyAttributes = {
      experimentName,
      sendOptimizelyEvents: true,
      experimentVariant: variant,
      optimizelyComponentName: 'cta',
    };
  }

  // Remove itemCount from groupTracker as it's not needed for MessageBanner
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { itemCount, ...groupTrackerRest } =
    eventTrackingData?.groupTracker || {};

  const eventTrackingDataWithoutItemCount = eventTrackingData && {
    ...eventTrackingData,
    groupTracker: groupTrackerRest,
    ...optimizelyAttributes,
  };

  const viewTracker = useViewTracker(eventTrackingDataWithoutItemCount);

  const imgSrcLarge = image?.replace(
    '{width}',
    `${styles.IMAGE_WIDTH_GROUP_3_MIN_WIDTH}`,
  );

  const baseResponsiveImageConfig = {
    imageUrlTemplate: image,
    mq: themeMq,
    srcSetSeparator: MULTILINE_SRCSET_SEPARATOR,
  };

  const responsiveImage = hasDesktopImageLayout
    ? createResponsiveSrcSet({
        ...baseResponsiveImageConfig,
        // mobile 1x/2x, tablet 1x/2x, desktop 1x/2x
        widths: [
          styles.IMAGE_WIDTH,
          styles.IMAGE_WIDTH * 2,
          styles.IMAGE_WIDTH_GROUP_3_MIN_WIDTH,
          styles.IMAGE_WIDTH_GROUP_3_MIN_WIDTH * 2,
          styles.IMAGE_WIDTH_GROUP_4_MIN_WIDTH,
          styles.IMAGE_WIDTH_GROUP_4_MIN_WIDTH * 2,
        ],
        sizesBuilder: ({ widths, mq }) =>
          `${removeMediaQueryPrefix(mq.GROUP_2_MAX_WIDTH)} ${widths[0]}px, ${removeMediaQueryPrefix(mq.GROUP_3_MAX_WIDTH)} ${widths[2]}px, ${widths[4]}px`,
      })
    : createResponsiveSrcSet({
        ...baseResponsiveImageConfig,
        imageWidthSmall: styles.IMAGE_WIDTH,
        imageWidthLarge: styles.IMAGE_WIDTH_GROUP_3_MIN_WIDTH,
      });

  return (
    <div
      {...viewTracker}
      css={styles.card}
      className={clsx(hasDesktopImageLayout && layoutStyles.cardDesktop)}
    >
      <div
        css={styles.textWrap}
        className={clsx(hasDesktopImageLayout && layoutStyles.textWrapDesktop)}
      >
        {children}
        <Paragraph
          size="longPrimer"
          className={layoutStyles.paragraph}
          css={styles.paragraph}
        >
          {description}
        </Paragraph>
      </div>
      <div
        css={styles.flex}
        className={clsx(hasDesktopImageLayout && layoutStyles.flexDesktop)}
      >
        <CallToActionLink
          url={link}
          className={clsx(
            'focusIndicatorInvert',
            layoutStyles.callToActionLink,
            hasDesktopImageLayout && layoutStyles.callToActionLinkDesktop,
          )}
          enableGlow={shouldEnableGlow}
          eventTrackingData={eventTrackingDataWithoutItemCount}
        >
          <CallToActionLink.ButtonLikeWrapper>
            <CallToActionLink.Text
              shouldUnderlineOnHoverFocus
              className={layoutStyles.callToActionLinkText}
            >
              {linkText}
              <CallToActionLink.Chevron />
            </CallToActionLink.Text>
          </CallToActionLink.ButtonLikeWrapper>
        </CallToActionLink>
        {image && (
          <div
            css={styles.image}
            className={clsx(hasDesktopImageLayout && layoutStyles.imageDesktop)}
          >
            <Image
              alt=""
              src={imgSrcLarge as string}
              srcSet={responsiveImage?.srcSet}
              sizes={responsiveImage?.sizes}
              placeholder={false}
              aspectRatio={[16, 9]}
              fillParentAtDesktop={hasDesktopImageLayout}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default MessageBanner;
