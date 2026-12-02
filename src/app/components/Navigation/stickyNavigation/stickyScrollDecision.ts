import {
  STICKY_NAV_EXIT_BUFFER_PX,
  STICKY_NAV_HIDE_SCROLL_DISTANCE_PX,
  STICKY_NAV_SHOW_SCROLL_DISTANCE_PX,
} from '../config';

// Time a pinned bar is held in place after focus moves, so the browser's own
// scrolling (and a late focus report) can finish.
export const FOCUS_SETTLE_MS = 400;
// Time scrolling keeps counting as deliberate after the last input, or the
// last frame in which a deliberate scroll moved the page.
export const DELIBERATE_SCROLL_WINDOW_MS = 400;

// ---------------------------------------------------------------------
// Scroll causes
//
// Focus moves can make the browser or VoiceOver scroll the page. That looks
// like the reader scrolling, but must not show, hide or unpin the bar.
// Three pieces of state tell the two apart:
//
// - Latch: set by a focus move and released only by deliberate input. Scroll
//   direction is ignored while it is set. It has no timer because VoiceOver
//   can scroll long after the last focus event; a missed input then leaves
//   the bar hidden rather than sweeping it away from someone using it.
// - Settle window: holds a pinned bar after a focus move so a late focus
//   report isn't too late. Rechecked when it ends, as no scroll event may
//   follow.
// - Deliberate window: renewed while the page keeps moving, so momentum
//   stays deliberate. Tells the reader's scroll from an unexplained one that
//   would unpin the bar.
// ---------------------------------------------------------------------

export type ScrollCauses = {
  isFocusNavigationLatched: boolean;
  focusSettleUntil: number;
  deliberateUntil: number;
};

export const INITIAL_SCROLL_CAUSES: ScrollCauses = {
  isFocusNavigationLatched: false,
  focusSettleUntil: 0,
  deliberateUntil: 0,
};

export const focusMoved = (
  causes: ScrollCauses,
  now: number,
): ScrollCauses => ({
  ...causes,
  isFocusNavigationLatched: true,
  focusSettleUntil: now + FOCUS_SETTLE_MS,
});

export const deliberateInput = (now: number): ScrollCauses => ({
  isFocusNavigationLatched: false,
  focusSettleUntil: 0,
  deliberateUntil: now + DELIBERATE_SCROLL_WINDOW_MS,
});

export const startFocusSettle = (
  causes: ScrollCauses,
  now: number,
): ScrollCauses => ({ ...causes, focusSettleUntil: now + FOCUS_SETTLE_MS });

export const isFocusSettling = (causes: ScrollCauses, now: number) =>
  now < causes.focusSettleUntil;

export type ScrollFrameCauses = {
  isFocusNavigationLatched: boolean;
  isFocusSettling: boolean;
  isDeliberateScroll: boolean;
};

/**
 * Reads the causes for one frame, renewing the deliberate window if it is
 * still moving the page.
 */
export const observeScrollFrame = (
  causes: ScrollCauses,
  now: number,
  hasScrolled: boolean,
) => {
  const isDeliberateScroll = now < causes.deliberateUntil;
  const frame: ScrollFrameCauses = {
    isFocusNavigationLatched: causes.isFocusNavigationLatched,
    isFocusSettling: isFocusSettling(causes, now),
    isDeliberateScroll,
  };
  const next =
    hasScrolled && isDeliberateScroll
      ? { ...causes, deliberateUntil: now + DELIBERATE_SCROLL_WINDOW_MS }
      : causes;

  return { causes: next, frame };
};

// ---------------------------------------------------------------------
// Scroll decision
// ---------------------------------------------------------------------

export type BarState = {
  isPinned: boolean;
  isVisible: boolean;
  downwardScrollStartY: number | null;
  upwardScrollStartY: number | null;
};

export const INITIAL_BAR_STATE: BarState = {
  isPinned: false,
  isVisible: false,
  downwardScrollStartY: null,
  upwardScrollStartY: null,
};

export type ScrollFrame = {
  scrollY: number;
  previousScrollY: number;
  hasScrolled: boolean;
  /** Top of the sticky navigation anchor, or null if the page has none. */
  anchorTop: number | null;
  navSlotTop: number | null;
  causes: ScrollFrameCauses;
  isFocusInNav: boolean;
  isMenuOpen: boolean;
  /**
   * The bar's rendered phase is `onScreen`, not a measured position. Unlike
   * `previous.isVisible`, the last decision, it lags: a bar just told to hide
   * stays `onScreen` until its phase moves on, so late-arriving focus can
   * rescue it.
   */
  isOnScreen: boolean;
};

export type ScrollDecision =
  | { kind: 'deferUnpin'; bar: BarState }
  | {
      kind: 'apply';
      bar: BarState;
      closeMenu: boolean;
      resetSecondaryScroll: boolean;
    };

/**
 * Decides what the bar should be doing for one frame. Rules apply in order:
 * scroll direction, pinned, Safari defer, visible, then the actions the caller
 * must take.
 */
export const decideScrollFrame = (
  frame: ScrollFrame,
  previous: BarState,
): ScrollDecision => {
  const { scrollY, previousScrollY, anchorTop, navSlotTop, causes } = frame;

  // Direction can't be trusted while a focus move may have caused the scroll.
  const isScrollingUp =
    scrollY < previousScrollY && !causes.isFocusNavigationLatched;
  const isScrollingDown =
    scrollY > previousScrollY && !causes.isFocusNavigationLatched;

  let { downwardScrollStartY, upwardScrollStartY } = previous;
  if (isScrollingUp) {
    downwardScrollStartY = null;
  } else if (
    isScrollingDown &&
    previous.isVisible &&
    downwardScrollStartY === null
  ) {
    downwardScrollStartY = previousScrollY;
  }

  if (isScrollingDown) {
    upwardScrollStartY = null;
  } else if (
    isScrollingUp &&
    !previous.isVisible &&
    upwardScrollStartY === null
  ) {
    upwardScrollStartY = previousScrollY;
  }

  // The bar appears at the start of the article but has to be scrolled well
  // clear of it before it goes away, so it isn't lost from under the cursor.
  const isPastEntryPoint = anchorTop !== null && anchorTop <= 0;
  const isPastExitPoint =
    anchorTop !== null && anchorTop <= STICKY_NAV_EXIT_BUFFER_PX;

  const hasReachedNavSlot = navSlotTop !== null && navSlotTop >= 0;

  // The normal navigation must return at the page top, even within the buffer.
  const isAtPageTop = scrollY <= 0;

  // A bar on screen isn't taken away from someone using it: while focus
  // settles, or while latched with focus inside it.
  const isHeldForFocus =
    frame.isOnScreen &&
    (causes.isFocusSettling ||
      (causes.isFocusNavigationLatched && frame.isFocusInNav));

  // Require deliberate scroll movement in either direction to prevent
  // the bar jumping in and out of view during small directional changes.
  const hasPassedHideDistance =
    downwardScrollStartY !== null &&
    scrollY - downwardScrollStartY >= STICKY_NAV_HIDE_SCROLL_DISTANCE_PX;
  const hasPassedShowDistance =
    upwardScrollStartY !== null &&
    upwardScrollStartY - scrollY >= STICKY_NAV_SHOW_SCROLL_DISTANCE_PX;

  let isPinned: boolean;
  if (isHeldForFocus) isPinned = true;
  else if (previous.isPinned)
    isPinned =
      causes.isFocusSettling ||
      (!isAtPageTop &&
        (navSlotTop !== null ? !hasReachedNavSlot : isPastExitPoint));
  else isPinned = isPastEntryPoint && isScrollingUp && hasPassedShowDistance;

  // Safari can commit a scroll to the page top before reporting focus on the
  // bar. Unpinning right away would make the bar inert first, so the caller
  // waits out the settle window. Only a new scroll starts the wait, so it
  // expires if focus never comes.
  const shouldDeferUnpin =
    previous.isVisible &&
    frame.isOnScreen &&
    !isPinned &&
    frame.hasScrolled &&
    !causes.isDeliberateScroll;
  if (shouldDeferUnpin) {
    return {
      kind: 'deferUnpin',
      bar: { ...previous, downwardScrollStartY, upwardScrollStartY },
    };
  }

  const isVisible =
    isPinned &&
    (isHeldForFocus ||
      (isScrollingUp && hasPassedShowDistance) ||
      (previous.isVisible && !hasPassedHideDistance));

  const unpinned = previous.isPinned && !isPinned;
  const hidden = previous.isVisible && !isVisible;
  // The standard and sticky navigation share menu state, so a menu left open
  // on the standard one must close before the bar appears.
  const appearedWithMenuOpen =
    !previous.isVisible && isVisible && !isHeldForFocus && frame.isMenuOpen;

  return {
    kind: 'apply',
    bar: { isPinned, isVisible, downwardScrollStartY, upwardScrollStartY },
    closeMenu: unpinned || hidden || appearedWithMenuOpen,
    resetSecondaryScroll: hidden,
  };
};
