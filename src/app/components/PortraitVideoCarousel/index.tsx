import { use, useCallback, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { RequestContext } from '#app/contexts/RequestContext';
import { ServiceContext } from '#app/contexts/ServiceContext';
import useViewTracker from '#app/hooks/useViewTracker';
import { EventTrackingData } from '#app/lib/analyticsUtils/types';
import useHydrationDetection from '#app/hooks/useHydrationDetection';
import useClickTrackerHandler from '#app/hooks/useClickTrackerHandler';
import SkipLinkWrapper from '#app/components/SkipLinkWrapper';
import styles from './index.styles';
import PortraitVideoModal from '../PortraitVideoModal';
import { BumpLoader } from '../MediaLoader';
import PortraitVideoPromo from './PortraitVideoPromo';
import PortraitCarouselNavigation from './PortraitVideoCarouselNavigation';
import Heading from '../Heading';
import PortraitVideoNoJs from './PortraitVideoNoJs';
import { PortraitClipMediaBlock } from '../MediaLoader/types';
import Subheading from '../Curation/Subhead';
import headingStyles from './index.module.scss';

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

  const {
    name,
    type,
    position,
    resourceId,
    link: groupLink,
  } = eventTrackingData?.groupTracker || {};
  const groupTracker = useMemo(
    () => ({
      ...(name !== undefined && { name }),
      ...(type !== undefined && { type }),
      ...(position !== undefined && { position }),
      ...(resourceId !== undefined && { resourceId }),
      ...(groupLink !== undefined && { link: groupLink }),
      itemCount: blocks.length,
    }),
    [name, type, position, resourceId, groupLink, blocks.length],
  );

  const eventTrackingDataExtended = {
    ...eventTrackingData,
    groupTracker,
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
              eventTrackingData={eventTrackingDataExtended}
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
