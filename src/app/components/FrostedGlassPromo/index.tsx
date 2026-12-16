/* eslint-disable jsx-a11y/anchor-has-content */
import type { ReactNode } from 'react';

import { PropsWithChildren, use, useEffect, useRef, useState } from 'react';
import clsx from 'clsx';

import IMAGE from '../Image';
import makeRelativeUrlPath from '../../lib/utilities/makeRelativeUrlPath';
import useClickTrackerHandler from '../../hooks/useClickTrackerHandler';
import { RequestContext } from '../../contexts/RequestContext';

import FrostedGlassPanel from './FrostedGlassPanel';
import withData from './withData';

import styles from './index.module.scss';
import { EventTrackingBlock } from '../../models/types/eventTracking';
import { PromoProps } from './types';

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
  const [isPanelVisible, setIsPanelVisible] = useState(false);
  const panelWrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isAmp || isLite || isPanelVisible) return undefined;

    const element = panelWrapperRef.current;

    if (!element || typeof IntersectionObserver === 'undefined') {
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setIsPanelVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: `${PANEL_OFFSET}px 0px` },
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [isAmp, isLite, isPanelVisible]);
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
