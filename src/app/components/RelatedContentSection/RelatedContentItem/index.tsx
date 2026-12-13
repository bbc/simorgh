import { createIchefSrcSet } from '#app/utilities/imageSrcSets';
import Promo from '#components/OptimoPromos';
import isEmpty from 'ramda/src/isEmpty';
import useToggle from '#hooks/useToggle';
import {
  GEL_GROUP_2_SCREEN_WIDTH_MIN,
  GEL_GROUP_3_SCREEN_WIDTH_MIN,
} from '#psammead/gel-foundations/src/breakpoints';
import { ViewTracker } from '#app/lib/analyticsUtils/types';
import styles from './index.styles';
import timestampStyles from './index.module.scss';
import { EventTrackingBlock } from '../../../models/types/eventTracking';

type RelatedContentItemProps = {
  item: object;
  ariaLabelledBy: string;
  eventTrackingData?: EventTrackingBlock;
  viewTracker?: ViewTracker;
};

type PromoData = {
  model?: {
    blocks?: PromoData[];
    text?: string;
    locator?: string;
    originCode?: string;
    width?: number;
    height?: number;
    timestamp?: string;
  };
};

// Thumbnails render at 75px below 400px, 109px from 400px to 599px and 120px from 600px.
const THUMBNAIL_WIDTH = 120;
const SMALL_SCREEN_THUMBNAIL_WIDTH = 109;
const MOBILE_THUMBNAIL_WIDTH = 75;

const THUMBNAIL_SIZES = `(min-width: ${GEL_GROUP_3_SCREEN_WIDTH_MIN}) ${THUMBNAIL_WIDTH}px, 100vw`;
const MOBILE_THUMBNAIL_SIZES = `(min-width: ${GEL_GROUP_3_SCREEN_WIDTH_MIN}) ${THUMBNAIL_WIDTH}px, (min-width: ${GEL_GROUP_2_SCREEN_WIDTH_MIN}) ${SMALL_SCREEN_THUMBNAIL_WIDTH}px, ${MOBILE_THUMBNAIL_WIDTH}px`;

const RelatedContentItem = ({
  item,
  ariaLabelledBy,
  eventTrackingData,
  viewTracker,
}: RelatedContentItemProps) => {
  const { enabled: mobileThumbnailSizesEnabled } = useToggle(
    'thumbnailMobileSizes',
  );

  if (!item || isEmpty(item)) return null;

  const promoData = item as PromoData;
  const headlineFirst =
    promoData?.model?.blocks?.[0]?.model?.blocks?.[0]?.model?.text ?? '';
  const headlineSecond =
    promoData?.model?.blocks?.[1]?.model?.blocks?.[0]?.model?.text ?? '';

  const headline = headlineFirst || headlineSecond;

  const assetUriFirst =
    promoData?.model?.blocks?.[0]?.model?.blocks?.[0]?.model?.blocks?.[0]?.model
      ?.locator ?? '';

  const assetUriSecond =
    promoData?.model?.blocks?.[1]?.model?.blocks?.[0]?.model?.blocks?.[0]?.model
      ?.locator ?? '';

  const assetUri = assetUriFirst || assetUriSecond;

  const DEFAULT_IMAGE_RES = 660;
  const imageResolutions = [70, 95, 144, 183, 240, 320, 660];
  const locatorDefault =
    promoData?.model?.blocks?.[0]?.model?.blocks?.[1]?.model?.locator;

  const locatorWithCaption =
    promoData?.model?.blocks?.[0]?.model?.blocks?.[2]?.model?.locator;

  const locator = locatorDefault || locatorWithCaption;

  const originCodeDefault =
    promoData?.model?.blocks?.[0]?.model?.blocks?.[1]?.model?.originCode;

  const originCodeWithCaption =
    promoData?.model?.blocks?.[0]?.model?.blocks?.[2]?.model?.originCode;

  const originCode = originCodeDefault || originCodeWithCaption;

  const altText =
    promoData?.model?.blocks?.[0]?.model?.blocks?.[0]?.model?.blocks?.[0]?.model
      ?.blocks?.[0]?.model?.text ?? '';

  const width =
    promoData?.model?.blocks?.[0]?.model?.blocks?.[1]?.model?.width ?? 240;

  const height =
    promoData?.model?.blocks?.[0]?.model?.blocks?.[1]?.model?.height ?? 0;

  const { primarySrcset, fallbackSrcset, src } = createIchefSrcSet({
    originCode: originCode as string,
    locator: locator as string,
    originalImageWidth: width,
    imageResolutions,
    srcResolution: DEFAULT_IMAGE_RES,
  });

  const timestamp =
    promoData?.model?.blocks?.[2]?.model?.blocks?.[0]?.model?.timestamp ?? '';

  const titleTag = timestamp ? 'h3' : 'div';

  const titleHasContent = titleTag === 'h3';

  return (
    <div
      className={timestampStyles.wrapper}
      css={[styles.wrapper, headlineFirst && styles.promoFullWidth]}
      {...viewTracker}
    >
      <Promo
        to={assetUri}
        ariaLabelledBy={ariaLabelledBy}
        eventTrackingData={eventTrackingData}
      >
        {locator ? (
          <Promo.Image
            src={src}
            altText={altText}
            srcset={primarySrcset}
            fallbackSrcset={fallbackSrcset}
            sizes={
              mobileThumbnailSizesEnabled
                ? MOBILE_THUMBNAIL_SIZES
                : THUMBNAIL_SIZES
            }
            width={width}
            height={height}
          />
        ) : null}
        <Promo.ContentWrapper>
          <Promo.Title
            css={titleHasContent ? styles.promoTitle : null}
            as={titleTag}
          >
            <Promo.Link>
              <Promo.Content headline={headline} />
            </Promo.Link>
          </Promo.Title>
          <Promo.Timestamp className={timestampStyles.promoTimestamp}>
            {timestamp}
          </Promo.Timestamp>
        </Promo.ContentWrapper>
      </Promo>
    </div>
  );
};

export default RelatedContentItem;
