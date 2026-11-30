import {
  use,
  useCallback,
  useEffect,
  useRef,
  useState,
  type TransitionEvent,
} from 'react';
import { RequestContext } from '#app/contexts/RequestContext';
import subscribeToMediaQuery from '#hooks/useMediaQuery/subscribeToMediaQuery';
import { ARTICLE_PAGE } from '#app/routes/utils/pageTypes';
import {
  FOCUSABLE_ITEMS_SELECTOR,
  STICKY_MIN_VIEWPORT_HEIGHT,
  STICKY_NAV_ARTICLE_START_SELECTOR,
  STICKY_NAV_TAB_STOP_SELECTOR,
  STICKY_TRANSITION_DURATION_MS,
} from './config';
import {
  FOCUS_SETTLE_MS,
  INITIAL_BAR_STATE,
  INITIAL_SCROLL_CAUSES,
  type ScrollCauses,
  decideScrollFrame,
  deliberateInput,
  focusMoved,
  isFocusSettling,
  observeScrollFrame,
  startFocusSettle,
} from './stickyScrollDecision';

// Resizing fires in bursts, and only the bar's measured height can change as
// a result, so the work is deferred until the burst has settled.
const RESIZE_DEBOUNCE_MS = 150;

// Every one of these has to hold before the bar is allowed to pin. Some
// qualify the viewport by matching ("wide enough to fit the bar"), others by
// not matching ("the reader has not asked for reduced motion"), so each one
// states which result it needs.
const STICKY_MEDIA_QUERIES = [
  { query: '(min-width: 300px)', qualifiesWhen: 'matches' },
  { query: '(max-width: 1007px)', qualifiesWhen: 'matches' },
  {
    query: `(min-height: ${STICKY_MIN_VIEWPORT_HEIGHT}px)`,
    qualifiesWhen: 'matches',
  },
  { query: '(prefers-reduced-motion: reduce)', qualifiesWhen: 'doesNotMatch' },
  {
    query: '(orientation: landscape) and (max-height: 500px)',
    qualifiesWhen: 'doesNotMatch',
  },
] as const;

type StickyMediaQuery = (typeof STICKY_MEDIA_QUERIES)[number];

const qualifies = ({ qualifiesWhen }: StickyMediaQuery, matches: boolean) =>
  qualifiesWhen === 'matches' ? matches : !matches;

/**
 * How far the bar has got through showing or hiding itself.
 *
 * - `idle` — not pinned; sitting in the normal page flow.
 * - `painting` — pinned just above the viewport, waiting for its first paint.
 *   The browser needs to have drawn the bar in its starting position before
 *   the transform changes, otherwise it jumps to the end with no slide.
 * - `offScreen` — pinned, painted and parked out of sight.
 * - `onScreen` — pinned and slid fully into view.
 */
type StickyPhase = 'idle' | 'painting' | 'offScreen' | 'onScreen';

// What the scroll position says the bar *ought* to be doing, as opposed to
// the phase above, which is where its animation has actually got to.
const INITIAL_SCROLL_STATE = {
  shouldBePinned: false,
  shouldBeVisible: false,
  height: 0,
};

/**
 * Keeps a ref in step with a value, so that long-lived listeners — which
 * subscribe once and would otherwise capture whatever the value was when
 * they were set up — can read the current one.
 */
const useLatestRef = <T>(value: T) => {
  const ref = useRef(value);
  useEffect(() => {
    ref.current = value;
  }, [value]);
  return ref;
};

type UseStickyNavigationProps = {
  isOpen: boolean;
  closeMenu: () => void;
  isExperimentEnabled: boolean;
};

/**
 * Drives the navigation bar that re-appears, pinned to the top of the
 * viewport, when the reader scrolls back up through an article.
 *
 * Returns the refs to attach to the markup, the flags describing how the bar
 * should currently be rendered, and the transition handler that retires it
 * once it has slid away.
 */
const useStickyNavigation = ({
  isOpen,
  closeMenu,
  isExperimentEnabled,
}: UseStickyNavigationProps) => {
  const { isLite, pageType } = use(RequestContext);

  // None of these can change without a new page load, so the viewport
  // listeners below are only ever attached on pages that could use them.
  const isSupported =
    isExperimentEnabled && pageType === ARTICLE_PAGE && !isLite;

  const [isViewportEligible, setIsViewportEligible] = useState(false);
  const isEnabled = isSupported && isViewportEligible;

  const [{ shouldBePinned, shouldBeVisible, height }, setScrollState] =
    useState(INITIAL_SCROLL_STATE);
  const [phase, setPhase] = useState<StickyPhase>('idle');
  // Declared before the effects that read it, so it is current when they run.
  const isVisibleRef = useLatestRef(phase === 'onScreen');
  const [hasBeenVisible, setHasBeenVisible] = useState(false);

  const navSlotRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLDivElement>(null);
  const dropDownNavRef = useRef<HTMLDivElement>(null);
  const secondaryScrollRef = useRef<HTMLDivElement>(null);
  const isOpenRef = useLatestRef(isOpen);
  const closeMenuRef = useLatestRef(closeMenu);
  // Shared with the animation effect, which reads the focus settle window.
  const scrollCausesRef = useRef<ScrollCauses>(INITIAL_SCROLL_CAUSES);

  // ---------------------------------------------------------------------
  // Eligibility: does this viewport qualify for a sticky bar at all?
  // ---------------------------------------------------------------------

  useEffect(() => {
    if (!isSupported) return undefined;

    const mediaQueryLists = STICKY_MEDIA_QUERIES.map(({ query }) =>
      window.matchMedia(query),
    );
    // Mirrors each query's latest result. Updated from the change event
    // rather than re-read from the list, because a list reports its own
    // state rather than the one the event is announcing.
    const results = mediaQueryLists.map(({ matches }) => matches);
    const getIsEligible = () =>
      STICKY_MEDIA_QUERIES.every((mediaQuery, index) =>
        qualifies(mediaQuery, results[index]),
      );

    setIsViewportEligible(getIsEligible());

    const unsubscribes = mediaQueryLists.map((mediaQueryList, index) => {
      const handleChange = ({
        matches,
      }: MediaQueryList | MediaQueryListEvent) => {
        results[index] = matches;
        const isEligible = getIsEligible();
        setIsViewportEligible(isEligible);
        // The dropdown belongs to the sticky bar. If the viewport stops
        // qualifying while it is open, it would otherwise be left hanging
        // open on the normal, non-sticky navigation.
        if (!isEligible) closeMenuRef.current();
      };

      return subscribeToMediaQuery(mediaQueryList, handleChange);
    });

    return () => unsubscribes.forEach(unsubscribe => unsubscribe());
  }, [isSupported, closeMenuRef]);

  // ---------------------------------------------------------------------
  // Scroll tracking: what the reader's scroll position says the bar should
  // be doing. How focus-driven scrolls are told apart from the reader's own
  // is explained in stickyScrollDecision.ts.
  // ---------------------------------------------------------------------

  useEffect(() => {
    setScrollState(INITIAL_SCROLL_STATE);
    scrollCausesRef.current = INITIAL_SCROLL_CAUSES;
    if (!isEnabled) return undefined;

    // Cached DOM reads. Measuring these on every frame would force the
    // browser to recalculate layout in the middle of a scroll.
    const measurements = { height: 0, articleStart: null as Element | null };
    // Where the previous frame left off. Kept here, not read back from React
    // state, so the state updater below stays a pure calculation.
    const tracking = {
      lastScrollY: window.scrollY,
      bar: INITIAL_BAR_STATE,
    };
    // Outstanding scheduled work, cancelled on teardown.
    const pending = {
      animationFrame: null as number | null,
      resizeTimeout: 0,
      // Re-checks the bar once the focus settle window ends.
      focusSettleRecheckTimeout: 0,
    };

    const resolveArticleStart = () => {
      if (!measurements.articleStart?.isConnected) {
        measurements.articleStart = document.querySelector(
          STICKY_NAV_ARTICLE_START_SELECTOR,
        );
      }
      return measurements.articleStart;
    };

    const measureHeight = () => {
      const slot = navSlotRef.current;
      const nav = navRef.current;
      if (!slot || !nav) return;
      measurements.height =
        nav.getBoundingClientRect().height ||
        slot.getBoundingClientRect().height;
    };

    const update = () => {
      pending.animationFrame = null;
      if (!navSlotRef.current || !navRef.current) return;

      const { scrollY } = window;
      const now = Date.now();
      const previousScrollY = tracking.lastScrollY;
      const hasScrolled = scrollY !== previousScrollY;
      const observed = observeScrollFrame(
        scrollCausesRef.current,
        now,
        hasScrolled,
      );
      scrollCausesRef.current = observed.causes;
      tracking.lastScrollY = scrollY;

      const decision = decideScrollFrame(
        {
          scrollY,
          previousScrollY,
          hasScrolled,
          anchorTop: resolveArticleStart()?.getBoundingClientRect().top ?? null,
          causes: observed.frame,
          isFocusInNav: navRef.current.contains(document.activeElement),
          isMenuOpen: isOpenRef.current,
          isOnScreen: isVisibleRef.current,
        },
        tracking.bar,
      );

      if (decision.kind === 'deferUnpin') {
        tracking.bar = {
          ...tracking.bar,
          downwardScrollStartY: decision.downwardScrollStartY,
        };
        scrollCausesRef.current = startFocusSettle(
          scrollCausesRef.current,
          now,
        );
        window.clearTimeout(pending.focusSettleRecheckTimeout);
        // Same as scheduleUpdate, which can't be called here: it is declared
        // below and refers to `update`.
        pending.focusSettleRecheckTimeout = window.setTimeout(() => {
          if (pending.animationFrame === null) {
            pending.animationFrame = window.requestAnimationFrame(update);
          }
        }, FOCUS_SETTLE_MS);
        return;
      }

      const { bar, unpinned, appearedWithMenuOpen, hidden } = decision;

      if (unpinned) closeMenuRef.current();

      // The original and sticky navigation share the same menu state, so a
      // menu left open on the original must close before the sticky copy
      // appears, or its dropdown would open without being asked.
      if (appearedWithMenuOpen) closeMenuRef.current();

      // Reset in the same tick that hides the bar, not from an effect after
      // React commits, so the bar is never caught mid-transition showing
      // wherever its row was last scrolled to.
      if (hidden) {
        closeMenuRef.current();
        const secondaryScroll = secondaryScrollRef.current;
        if (secondaryScroll) secondaryScroll.scrollLeft = 0;
      }
      tracking.bar = bar;

      setScrollState(previous => {
        const isUnchanged =
          previous.shouldBePinned === bar.isPinned &&
          previous.shouldBeVisible === bar.isVisible &&
          previous.height === measurements.height;

        return isUnchanged
          ? previous
          : {
              shouldBePinned: bar.isPinned,
              shouldBeVisible: bar.isVisible,
              height: measurements.height,
            };
      });
    };

    const scheduleUpdate = () => {
      if (pending.animationFrame !== null) return;
      pending.animationFrame = window.requestAnimationFrame(update);
    };

    const handleRelayout = () => {
      measureHeight();
      scheduleUpdate();
    };

    const handleResize = () => {
      window.clearTimeout(pending.resizeTimeout);
      pending.resizeTimeout = window.setTimeout(
        handleRelayout,
        RESIZE_DEBOUNCE_MS,
      );
    };

    // A forward Tab can carry focus out of the dropdown to the page top, where
    // the browser scrolls it fully into view. The recheck must run even if no
    // scroll event follows, or the bar could stay stuck in the state the
    // settle window forced.
    const latchFocusNavigation = () => {
      scrollCausesRef.current = focusMoved(scrollCausesRef.current, Date.now());
      tracking.bar = { ...tracking.bar, downwardScrollStartY: null };
      window.clearTimeout(pending.focusSettleRecheckTimeout);
      pending.focusSettleRecheckTimeout = window.setTimeout(
        scheduleUpdate,
        FOCUS_SETTLE_MS,
      );
    };

    // Deliberate input, or Shift+Tab (which reveals the bar): scroll
    // direction can be trusted again.
    const releaseFocusNavigation = () => {
      scrollCausesRef.current = deliberateInput(Date.now());
      window.clearTimeout(pending.focusSettleRecheckTimeout);
      scheduleUpdate();
    };

    // `keydown` records the direction for the `focusin` it causes, so
    // Shift+Tab can still reveal the bar while other focus moves latch.
    let isBackwardTab = false;
    const handleKeyDown = (event: KeyboardEvent) => {
      isBackwardTab = false;
      if (
        event.key !== 'Tab' ||
        event.defaultPrevented ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey
      ) {
        return;
      }
      isBackwardTab = event.shiftKey;
      if (isBackwardTab) releaseFocusNavigation();
      else latchFocusNavigation();
    };
    const handleScrollKeyDown = (event: KeyboardEvent) => {
      if (
        event.defaultPrevented ||
        event.altKey ||
        (event.ctrlKey && !['Home', 'End'].includes(event.key)) ||
        (event.metaKey && !['ArrowUp', 'ArrowDown'].includes(event.key)) ||
        (event.shiftKey && event.key !== ' ') ||
        ![
          'ArrowUp',
          'ArrowDown',
          'PageUp',
          'PageDown',
          'Home',
          'End',
          ' ',
        ].includes(event.key)
      ) {
        return;
      }
      const { target } = event;
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          target.closest('input, textarea, select') ||
          (event.key === ' ' && target.closest('button, [role="button"]')))
      ) {
        return;
      }
      releaseFocusNavigation();
    };
    const handleFocusIn = () => {
      if (!isBackwardTab || navRef.current?.contains(document.activeElement)) {
        latchFocusNavigation();
      }
      isBackwardTab = false;
      scheduleUpdate();
    };
    let touchStart: { x: number; y: number } | undefined;
    const handleTouchStart = ({ touches }: TouchEvent) => {
      const [touch] = touches;
      touchStart = touch ? { x: touch.clientX, y: touch.clientY } : undefined;
    };
    // A deliberate gesture must still scroll normally right after focusing a
    // control, such as clicking the menu button. Browsers dispatch the press
    // before the focus it causes, so the focus latches again afterwards.
    const handlePointerScroll = (event: Event) => {
      const isInsideNavigation =
        event.target instanceof Node && navRef.current?.contains(event.target);
      if (
        event.defaultPrevented ||
        (event.type === 'pointerdown' && isInsideNavigation)
      ) {
        return;
      }
      // horizontal gestures in the navigation rows must not unpin the bar
      if (event.type === 'wheel') {
        const { deltaX, deltaY } = event as WheelEvent;
        if (
          deltaY === 0 ||
          (isInsideNavigation && Math.abs(deltaX) > Math.abs(deltaY))
        ) {
          return;
        }
      }
      if (event.type === 'touchmove' && isInsideNavigation && touchStart) {
        const [touch] = (event as TouchEvent).touches;
        if (
          touch &&
          (touch.clientY === touchStart.y ||
            Math.abs(touch.clientX - touchStart.x) >
              Math.abs(touch.clientY - touchStart.y))
        ) {
          return;
        }
      }
      isBackwardTab = false;
      releaseFocusNavigation();
    };

    measureHeight();

    const navObserver = new ResizeObserver(handleRelayout);
    if (navRef.current) navObserver.observe(navRef.current);
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });
    // Capture phase, so it runs before the dropdown's key handler, which can
    // move focus; the resulting `focusin` needs `isBackwardTab` already set.
    window.addEventListener('keydown', handleKeyDown, true);
    // Bubble phase, so controls can `preventDefault()` a scrolling key (such
    // as Space on a button) before it releases the latch.
    window.addEventListener('keydown', handleScrollKeyDown);
    document.addEventListener('focusin', handleFocusIn);
    window.addEventListener('wheel', handlePointerScroll, { passive: true });
    window.addEventListener('pointerdown', handlePointerScroll, {
      passive: true,
    });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handlePointerScroll, {
      passive: true,
    });

    return () => {
      navObserver.disconnect();
      window.clearTimeout(pending.resizeTimeout);
      window.clearTimeout(pending.focusSettleRecheckTimeout);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('keydown', handleKeyDown, true);
      window.removeEventListener('keydown', handleScrollKeyDown);
      document.removeEventListener('focusin', handleFocusIn);
      window.removeEventListener('wheel', handlePointerScroll);
      window.removeEventListener('pointerdown', handlePointerScroll);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handlePointerScroll);
      if (pending.animationFrame !== null) {
        window.cancelAnimationFrame(pending.animationFrame);
      }
    };
  }, [isEnabled, isOpenRef, closeMenuRef, isVisibleRef]);

  // ---------------------------------------------------------------------
  // Animation: moving the bar between the page flow and the pinned position.
  // ---------------------------------------------------------------------

  useEffect(() => {
    if (!isEnabled) {
      setPhase('idle');
      return undefined;
    }

    if (!shouldBePinned) {
      // Sliding away would make the bar inert and drop focus from it, so a
      // bar holding focus is retired in place instead.
      if (navRef.current?.contains(document.activeElement)) {
        // The unpin can land just before the browser reports focus arriving
        // (the Safari case in update()). Wait while focus settles: the focus
        // event rechecks, and pinning again cancels this timer.
        if (
          isVisibleRef.current &&
          isFocusSettling(scrollCausesRef.current, Date.now())
        ) {
          const timeout = window.setTimeout(
            () => setPhase('idle'),
            FOCUS_SETTLE_MS,
          );
          return () => window.clearTimeout(timeout);
        }
        setPhase('idle');
        return undefined;
      }
      // Start sliding away. Dropping back out of fixed positioning has to
      // wait for that slide to finish, which is signalled by whichever of
      // these two arrives first:
      //   - onTransitionEnd below, which is the normal case; and
      //   - this timeout, covering the cases where no transition event ever
      //     arrives at all, such as the bar never having been painted on
      //     screen, or the tab sitting in the background.
      // Both settle on the same 'idle' phase, so whichever wins is harmless.
      setPhase(previous => (previous === 'onScreen' ? 'offScreen' : previous));
      const timeout = window.setTimeout(
        () => setPhase('idle'),
        STICKY_TRANSITION_DURATION_MS,
      );
      return () => window.clearTimeout(timeout);
    }

    if (!shouldBeVisible) {
      setPhase('offScreen');
      return undefined;
    }

    // Coming from the normal page flow the bar needs a frame to paint in its
    // starting position before it can animate; a bar that is already pinned
    // has done that already and goes straight to sliding in.
    setPhase(previous => (previous === 'idle' ? 'painting' : previous));
    const frames = { paint: 0, slideIn: 0 };
    frames.paint = window.requestAnimationFrame(() => {
      setPhase(previous => (previous === 'painting' ? 'offScreen' : previous));
      frames.slideIn = window.requestAnimationFrame(() => setPhase('onScreen'));
    });

    return () => {
      window.cancelAnimationFrame(frames.paint);
      window.cancelAnimationFrame(frames.slideIn);
    };
  }, [isEnabled, shouldBePinned, shouldBeVisible, isVisibleRef]);

  const isVisible = phase === 'onScreen';
  const isPinned = phase !== 'idle';

  useEffect(() => {
    if (isVisible) setHasBeenVisible(true);
  }, [isVisible]);

  // Retires the bar from fixed positioning the moment it has finished
  // sliding away, instead of waiting out the fallback timeout above.
  const onTransitionEnd = useCallback(
    (event: TransitionEvent<HTMLDivElement>) => {
      const hasFinishedSlidingAway =
        event.target === event.currentTarget &&
        event.propertyName === 'transform' &&
        !shouldBePinned;
      if (hasFinishedSlidingAway) setPhase('idle');
    },
    [shouldBePinned],
  );

  // ---------------------------------------------------------------------
  // accessibility: keeping focused content visible and the bar reachable
  // ---------------------------------------------------------------------

  useEffect(() => {
    const { documentElement } = document;
    documentElement.style.scrollPaddingTop = isVisible ? `${height}px` : '';
    return () => {
      documentElement.style.scrollPaddingTop = '';
    };
  }, [isVisible, height]);

  // scrollPaddingTop only covers the browser's own "scroll an off-screen
  // element into view" behaviour. Something already on screen when it takes
  // focus is left where it is, which can leave it sitting behind the bar.
  // Scroll back up by however much of it the bar covers. Independent of the
  // scroll tracking `focusin` handler: the scroll event arrives later, so
  // registration order doesn't matter.
  useEffect(() => {
    if (!isVisible) return undefined;

    const revealFocusedElement = ({ target }: FocusEvent) => {
      if (
        !(target instanceof HTMLElement) ||
        navRef.current?.contains(target)
      ) {
        return;
      }
      const obscuredBy = height - target.getBoundingClientRect().top;
      if (obscuredBy > 0) window.scrollBy(0, -obscuredBy);
    };

    document.addEventListener('focusin', revealFocusedElement);
    return () => document.removeEventListener('focusin', revealFocusedElement);
  }, [isVisible, height]);

  // visible links and the menu button must remain reachable while the bar
  // is pinned over the article
  // dropdown links become tab stops when the menu opens and are excluded
  // again when it closes, while scrollable row wrappers stay out of tab order
  // use an explicit tabindex="0" rather than leaving the attribute off
  // safari can limit keyboard navigation to form controls depending on the
  // "press tab to highlight each item on a webpage" setting, so plain links
  // may otherwise be skipped
  // setting tabindex explicitly keeps the visible controls reachable without
  // relying on those settings
  useEffect(() => {
    const nav = navRef.current;
    if (!nav || !isVisible) return undefined;

    const dropDownNav = dropDownNavRef.current;
    const tabStops = Array.from(
      nav.querySelectorAll<HTMLElement>(STICKY_NAV_TAB_STOP_SELECTOR),
    );

    tabStops.forEach(tabStop => {
      const isControl = tabStop.matches(FOCUSABLE_ITEMS_SELECTOR);
      const isInClosedDropdown = !isOpen && dropDownNav?.contains(tabStop);
      tabStop.setAttribute(
        'tabindex',
        isControl && !isInClosedDropdown ? '0' : '-1',
      );
    });

    return () =>
      tabStops.forEach(tabStop => tabStop.removeAttribute('tabindex'));
  }, [isVisible, isOpen]);

  return {
    isEnabled,
    hasBeenVisible,
    /** Whether the bar is out of the page flow and fixed to the viewport. */
    isPinned,
    /** Pinned but not yet painted, so it must not be shown to anyone. */
    isAwaitingFirstPaint: phase === 'painting',
    /** Pinned but sitting out of sight above the viewport. */
    isOffScreen: phase === 'painting' || phase === 'offScreen',
    isVisible,
    height,
    navRef,
    navSlotRef,
    dropDownNavRef,
    secondaryScrollRef,
    onTransitionEnd,
  };
};

export default useStickyNavigation;
