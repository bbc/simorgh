import {
  CSSProperties,
  RefObject,
  use,
  useCallback,
  useEffect,
  useState,
} from 'react';

import { Chevron, ChevronOrientation } from '#app/components/icons';
import { ServiceContext } from '#app/contexts/ServiceContext';
import { PROMO_ITEM_WIDTH_MIN } from '../utils/styleUtils';
import styles from './index.module.scss';

const DEFAULT_TRANSLATION = {
  previous: 'Scroll to previous item',
  next: 'Scroll to next item',
};

type ScrollDirection = 'left' | 'right';

type PortraitVideoCarouselNavigationProps = {
  scrollPaneRef: RefObject<HTMLUListElement | null>;
  backgroundColor?: string;
};

export default ({
  scrollPaneRef,
  backgroundColor,
}: PortraitVideoCarouselNavigationProps) => {
  const {
    dir,
    translations: { carousel = DEFAULT_TRANSLATION },
  } = use(ServiceContext);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const { previous: isScrollableLeft, next: isScrollableRight } = carousel;

  const checkScrollButtons = useCallback(() => {
    if (!scrollPaneRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = scrollPaneRef.current;

    const absoluteLeftValue = Math.abs(scrollLeft);
    setCanScrollLeft(absoluteLeftValue > 0);
    setCanScrollRight(absoluteLeftValue + clientWidth + 1 < scrollWidth);
  }, [scrollPaneRef]);

  const scroll = (buttonTriggered: ScrollDirection) => {
    if (!scrollPaneRef.current) return;
    const scrollAmount =
      buttonTriggered === 'left' ? -PROMO_ITEM_WIDTH_MIN : PROMO_ITEM_WIDTH_MIN;
    scrollPaneRef.current.scrollBy({
      left: scrollAmount,
      behavior: 'smooth',
    });
    setTimeout(checkScrollButtons, 100);
  };

  useEffect(() => {
    const scrollElement = scrollPaneRef.current;
    if (scrollElement) {
      scrollElement.addEventListener('scroll', checkScrollButtons);
    }
    checkScrollButtons();
    return () => {
      if (scrollElement) {
        scrollElement.removeEventListener('scroll', checkScrollButtons);
      }
    };
  }, [checkScrollButtons, scrollPaneRef]);

  const overlayStyle: CSSProperties & { '--navigation-background'?: string } =
    backgroundColor ? { '--navigation-background': backgroundColor } : {};

  return (
    <div
      className={styles.buttonGroupOverlay}
      style={overlayStyle}
      aria-hidden="true"
    >
      <div className={styles.buttonGroup}>
        <button
          type="button"
          aria-label={isScrollableLeft}
          onClick={() => scroll(dir === 'ltr' ? 'left' : 'right')}
          disabled={!canScrollLeft}
          className={styles.navButton}
          tabIndex={-1}
          data-testid="pv-scroll-left"
        >
          <Chevron
            orientation={ChevronOrientation.BACKWARD}
            dir={dir}
            className={styles.icon}
          />
        </button>
        <button
          type="button"
          aria-label={isScrollableRight}
          onClick={() => scroll(dir === 'ltr' ? 'right' : 'left')}
          disabled={!canScrollRight}
          className={styles.navButton}
          tabIndex={-1}
          data-testid="pv-scroll-right"
        >
          <Chevron
            orientation={ChevronOrientation.FORWARD}
            dir={dir}
            className={styles.icon}
          />
        </button>
      </div>
    </div>
  );
};
