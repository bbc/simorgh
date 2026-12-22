/* eslint-disable jsx-a11y/anchor-has-content */
import type { ReactNode } from 'react';
import { PropsWithChildren, use } from 'react';

import clsx from 'clsx';

import { RequestContext } from '../../contexts/RequestContext';
import useClickTrackerHandler from '../../hooks/useClickTrackerHandler';
import useComponentView from '../../hooks/useComponentView';
import makeRelativeUrlPath from '../../lib/utilities/makeRelativeUrlPath';
import { EventTrackingBlock } from '../../models/types/eventTracking';
import IMAGE from '../Image';
import FrostedGlassPanel from './FrostedGlassPanel';
import styles from './index.module.scss';
import { PromoProps } from './types';
import withData from './withData';

const PANEL_OFFSET = 250;

type FrostedGlassPromoProps = {
  image: {
    src: string;
    srcSet: string;
    fallbackSrcset: string;
    primaryMimeType: string;
    fallbackMimeType: string;
    sizes: string;
    alt: string;
    ratio: number;
    width: number;
    height: number;
  };
  footer: ReactNode | null;
  url: string;
  eventTrackingData: EventTrackingBlock | null;
  index: number;
  minimumContrast: number;
  paletteSize: number;
};

const FrostedGlassPromo = ({
  image,
  children,
  footer = null,
  url,
  eventTrackingData = null,
  index = 0,
  minimumContrast = 8,
  paletteSize = 10,
}: PropsWithChildren<FrostedGlassPromoProps>) => {
  const { isAmp, isLite } = use(RequestContext);
  const isCanonical = !isAmp;
  const { isInView: isPanelVisible, ref: panelWrapperRef } = useComponentView({
    enabled: !isAmp && !isLite,
    threshold: 0,
    rootMargin: `${PANEL_OFFSET}px 0px`,
    once: true,
  });
  const relativeUrl = makeRelativeUrlPath(url);
  const {
    src,
    srcSet,
    fallbackSrcset: fallbackSrcSet,
    primaryMimeType: mediaType,
    fallbackMimeType,
    sizes,
    alt,
    width,
    height,
  } = image;

  const clickTracker = useClickTrackerHandler({
    ...(eventTrackingData || {}),
    url: relativeUrl,
  });

  const promoText = (
    <>
      <h3 className={styles.header}>
        <a
          className={clsx(styles.anchor, isAmp && styles.anchorAmp)}
          href={relativeUrl}
          {...(eventTrackingData && clickTracker)}
        >
          {children}
        </a>
      </h3>
      {footer}
    </>
  );

  const staticPanel = (
    <div
      className={clsx(
        styles.lazyloadPlaceholder,
        isAmp && styles.lazyloadPlaceholderAmp,
      )}
      data-testid="frosted-glass-lazyload-placeholder"
    >
      {promoText}
    </div>
  );

  // The ClickableArea component is an anchor ("a") element
  // Anchors cannot be self-closing under the HTML spec
  /* eslint-disable react/self-closing-comp */
  return (
    <div
      className={styles.componentWrapper}
      data-testid={`frosted-promo-${index}`}
    >
      {/* biome-ignore lint/a11y/useAnchorContent: The visible link provides the accessible name. */}
      <a
        className={styles.clickableArea}
        href={relativeUrl}
        {...(eventTrackingData && clickTracker)}
        aria-hidden="true"
        tabIndex={-1}
      />
      <IMAGE
        darkPlaceholder={isCanonical}
        lazyLoad
        {...{
          src,
          srcSet,
          fallbackSrcSet,
          mediaType,
          fallbackMediaType: fallbackMimeType,
          sizes,
          alt,
          width,
          height,
        }}
      />
      {isAmp || isLite ? (
        staticPanel
      ) : (
        <div ref={panelWrapperRef} className={styles.lazyloadWrapper}>
          {isPanelVisible ? (
            <FrostedGlassPanel
              image={image.src}
              minimumContrast={minimumContrast}
              paletteSize={paletteSize}
            >
              {promoText}
            </FrostedGlassPanel>
          ) : (
            staticPanel
          )}
        </div>
      )}
    </div>
  );
};

// This component can receive promo data in a range of different formats
// It uses a withData HoC to convert the prop to a standardised schema
// This array is the list of props that should just be passed straight through
// to the component, without requiring any preprocessing
const propsToPassThrough: (keyof PromoProps | 'children')[] = [
  'minimumContrast',
  'paletteSize',
  'isAmp',
];

export default withData(FrostedGlassPromo, propsToPassThrough);
