import { use, useCallback, useRef, useState } from 'react';

import { createPortal } from 'react-dom';

import SkipLinkWrapper from '#app/components/SkipLinkWrapper';
import { RequestContext } from '#app/contexts/RequestContext';
import { ServiceContext } from '#app/contexts/ServiceContext';
import useClickTrackerHandler from '#app/hooks/useClickTrackerHandler';
import useHydrationDetection from '#app/hooks/useHydrationDetection';
import useViewTracker from '#app/hooks/useViewTracker';
import { EventTrackingData } from '#app/lib/analyticsUtils/types';
import Subheading from '../Curation/Subhead';
import Heading from '../Heading';
import { BumpLoader } from '../MediaLoader';
import { PortraitClipMediaBlock } from '../MediaLoader/types';
import PortraitVideoModal from '../PortraitVideoModal';
import headingStyles from './index.module.scss';
import styles from './index.styles';
import PortraitCarouselNavigation from './PortraitVideoCarouselNavigation';
import PortraitVideoNoJs from './PortraitVideoNoJs';
import PortraitVideoPromo from './PortraitVideoPromo';

type PortraitVideoCarouselProps = {
  title?: string;
  blocks: PortraitClipMediaBlock[];
  eventTrackingData: EventTrackingData;
  className?: string;
  backgroundColor?: string;
  link?: string;
};

const PortraitVideoCarousel = ({
  title,
  blocks,
  eventTrackingData,
  className,
  backgroundColor,
  link,
}: PortraitVideoCarouselProps) => {
  const scrollRef = useRef<HTMLUListElement>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedVideoIndex, setSelectedVideoIndex] = useState<number | null>(
    null,
  );

  const { isLite, isAmp, nonce } = use(RequestContext);
  const { translations } = use(ServiceContext);

  const { skipContent } = translations || {};
  const {
    text: skipLinkText = 'Skip %title% and continue',
    endTextVisuallyHidden = 'End of %title%',
  } = skipContent || {};

  const fallbackTitle = translations?.media?.video || 'Video';

  const isHydrated = useHydrationDetection();

  const eventTrackingDataExtended = {
    ...eventTrackingData,
    groupTracker: {
      ...eventTrackingData?.groupTracker,
      itemCount: blocks.length,
    },
  };

  const viewTracker = useViewTracker(eventTrackingDataExtended);

  const subheadingClickTracker = useClickTrackerHandler(eventTrackingData);

  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false);
    setSelectedVideoIndex(null);
  }, []);

  if (isLite || isAmp) return null;

  const handlePromoClick = (index: number) => {
    if (blocks?.[index]?.model?.video) {
      setSelectedVideoIndex(index);
      setIsModalOpen(true);
    }
  };

  return (
    <>
      <BumpLoader nonce={nonce} />
      <section
        aria-label={title || translations.media.watch}
        role="region"
        data-testid="portrait-video-carousel"
        css={styles.section}
        className={className}
        {...viewTracker}
      >
        <SkipLinkWrapper
          endTextId="end-of-portrait-video-carousel"
          text={skipLinkText}
          endTextVisuallyHidden={endTextVisuallyHidden}
          terms={{ '%title%': title || fallbackTitle }}
        >
          {link && title ? (
            <Subheading link={link} {...subheadingClickTracker}>
              {title}
            </Subheading>
          ) : (
            title && (
              <Heading
                level={2}
                size="doublePica"
                fontVariant="sansBold"
                className={headingStyles.heading}
              >
                {title}
              </Heading>
            )
          )}
          <noscript>
            <PortraitVideoNoJs />
          </noscript>
          <div css={styles.carouselContainer}>
            <PortraitCarouselNavigation
              scrollPaneRef={scrollRef}
              backgroundColor={backgroundColor}
            />
            <ul
              ref={scrollRef}
              css={styles.carousel}
              data-testid="pv-carousel"
              tabIndex={-1}
              role="list"
            >
              {blocks.map((block, index) => (
                <PortraitVideoPromo
                  key={block?.model?.video?.id}
                  block={block}
                  onClick={() => handlePromoClick(index)}
                  blockPosition={index}
                  eventTrackingData={eventTrackingDataExtended}
                  isHydrated={isHydrated}
                />
              ))}
            </ul>
          </div>
          {isModalOpen &&
            selectedVideoIndex !== null &&
            createPortal(
              <PortraitVideoModal
                blocks={blocks}
                selectedVideoIndex={selectedVideoIndex}
                onClose={handleCloseModal}
                nonce={nonce}
                eventTrackingData={eventTrackingDataExtended}
              />,
              document.body,
            )}
        </SkipLinkWrapper>
      </section>
    </>
  );
};

export default PortraitVideoCarousel;
