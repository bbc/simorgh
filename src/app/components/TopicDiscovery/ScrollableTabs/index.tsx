import { useCallback, useEffect, useRef, useState, use } from 'react';
import { ServiceContext } from '#app/contexts/ServiceContext';
import { Chevron, ChevronOrientation } from '#app/components/icons';
import useClickTrackerHandler from '#app/hooks/useClickTrackerHandler';
import { ComponentExperimentProps } from '#app/models/types/global';
import { EventTrackingData } from '#app/lib/analyticsUtils/types';

import styles from './index.styles';

const SCROLL_TOLERANCE_PX = 1;

type ScrollableTabsProps = {
  tabs: { id: string; label: string }[];
  activeTabId: string;
  onTabChange: (tabId: string) => void;
  labelledBy: string;
  groupTracker?: EventTrackingData['groupTracker'];
  experimentProps?: ComponentExperimentProps;
  setShouldFocusPromos?: (value: boolean) => void;
  onTabKeyDown?: (
    event: React.KeyboardEvent<HTMLButtonElement>,
    tabId: string,
    isActive: boolean,
  ) => void;
};

const ScrollableTabs = ({
  tabs,
  activeTabId,
  onTabChange,
  labelledBy,
  groupTracker,
  experimentProps,
  onTabKeyDown,
}: ScrollableTabsProps) => {
  const { dir } = use(ServiceContext);
  const tabListRef = useRef<HTMLDivElement>(null);
  const [hasOverflow, setHasOverflow] = useState(false);
  const [canScrollPrevious, setCanScrollPrevious] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  const getClickTrackerHandler = useClickTrackerHandler;

  const checkOverflow = useCallback(() => {
    const el = tabListRef.current;
    if (!el) return;

    const { scrollLeft, scrollWidth, clientWidth } = el;
    const absScroll = Math.abs(scrollLeft);
    const isOverflowing = scrollWidth > clientWidth + SCROLL_TOLERANCE_PX;

    setHasOverflow(isOverflowing);
    setCanScrollPrevious(isOverflowing && absScroll > SCROLL_TOLERANCE_PX);
    setCanScrollNext(
      isOverflowing &&
        absScroll + clientWidth + SCROLL_TOLERANCE_PX < scrollWidth,
    );
  }, []);

  useEffect(() => {
    const el = tabListRef.current;
    if (!el) return undefined;

    const resizeObserver = new ResizeObserver(checkOverflow);
    resizeObserver.observe(el);

    const rafId = window.requestAnimationFrame(checkOverflow);

    el.addEventListener('scroll', checkOverflow);
    checkOverflow();

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      el.removeEventListener('scroll', checkOverflow);
    };
  }, [checkOverflow]);

  const scroll = (direction: 'previous' | 'next') => {
    const el = tabListRef.current;
    if (!el) return;

    const scrollAmount = el.clientWidth * 0.75;
    const isForward =
      (direction === 'next' && dir === 'ltr') ||
      (direction === 'previous' && dir === 'rtl');

    el.scrollBy({
      left: isForward ? scrollAmount : -scrollAmount,
      behavior: 'smooth',
    });
  };

  const scrollPreviousClickTracker = getClickTrackerHandler({
    componentName: 'topic-discovery-tab',
    groupTracker,
    itemTracker: {
      type: 'topic-discovery-tab-navigation',
      text: 'previous',
      position: 1,
    },
    preventNavigation: true,
    ...(experimentProps && experimentProps),
  });

  const scrollNextClickTracker = getClickTrackerHandler({
    componentName: 'topic-discovery-tab',
    groupTracker,
    itemTracker: {
      type: 'topic-discovery-tab-navigation',
      text: 'next',
      position: 2,
    },
    preventNavigation: true,
    ...(experimentProps && experimentProps),
  });

  return (
    <div css={styles.wrapper}>
      <div
        css={[
          styles.scrollButtonWrapper,
          !hasOverflow && styles.scrollButtonWrapperHidden,
        ]}
      >
        <button
          type="button"
          css={styles.scrollButton}
          onClick={event => {
            scroll('previous');
            scrollPreviousClickTracker?.onClick?.(event);
          }}
          disabled={!canScrollPrevious}
          aria-label="Scroll tabs left"
          data-testid="scroll-previous"
        >
          <Chevron orientation={ChevronOrientation.BACKWARD} dir={dir} />
        </button>
        {canScrollPrevious && (
          <span css={styles.scrollButtonFadeStart} aria-hidden="true" />
        )}
      </div>

      <div
        ref={tabListRef}
        role="tablist"
        aria-labelledby={labelledBy}
        css={styles.tabList}
      >
        {tabs.map((tab, index) => {
          const isActive = tab.id === activeTabId;

          const clickTrackerHandler = getClickTrackerHandler({
            componentName: 'topic-discovery-tab',
            groupTracker,
            itemTracker: {
              type: 'topic-discovery-tab',
              text: tab.label,
              position: index + 1,
              resourceId: tab.id,
            },
            preventNavigation: true,
            ...(experimentProps && experimentProps),
          });

          return (
            <button
              {...(isActive && { 'aria-controls': `tabpanel-${tab.id}` })}
              key={tab.id}
              type="button"
              role="tab"
              id={`tab-${tab.id}`}
              data-tab-id={tab.id}
              aria-selected={isActive}
              aria-controls={`tabpanel-${tab.id}`}
              css={[styles.tab, isActive && styles.tabActive]}
              onFocus={event => {
                event.currentTarget.scrollIntoView({
                  block: 'nearest',
                  inline: 'nearest',
                  behavior: 'smooth',
                });
              }}
              onClick={event => {
                onTabChange(tab.id);
                clickTrackerHandler?.onClick?.(event);
              }}
              onKeyDown={event => onTabKeyDown?.(event, tab.id, isActive)}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div
        css={[
          styles.scrollButtonWrapper,
          !hasOverflow && styles.scrollButtonWrapperHidden,
        ]}
      >
        {canScrollNext && (
          <span css={styles.scrollButtonFadeEnd} aria-hidden="true" />
        )}
        <button
          type="button"
          css={styles.scrollButton}
          onClick={event => {
            scroll('next');
            scrollNextClickTracker?.onClick?.(event);
          }}
          disabled={!canScrollNext}
          aria-label="Scroll tabs right"
          data-testid="scroll-next"
        >
          <Chevron orientation={ChevronOrientation.FORWARD} dir={dir} />
        </button>
      </div>
    </div>
  );
};

export default ScrollableTabs;
