import {
  STICKY_NAV_EXIT_BUFFER_PX,
  STICKY_NAV_HIDE_SCROLL_DISTANCE_PX,
  STICKY_NAV_SHOW_SCROLL_DISTANCE_PX,
} from '../config';
import {
  BarState,
  DELIBERATE_SCROLL_WINDOW_MS,
  FOCUS_SETTLE_MS,
  INITIAL_BAR_STATE,
  INITIAL_SCROLL_CAUSES,
  ScrollFrame,
  ScrollFrameCauses,
  decideScrollFrame,
  deliberateInput,
  focusMoved,
  isFocusSettling,
  observeScrollFrame,
  startFocusSettle,
} from './stickyScrollDecision';

const NOW = 10_000;

const quietCauses: ScrollFrameCauses = {
  isFocusNavigationLatched: false,
  isFocusSettling: false,
  isDeliberateScroll: false,
};

const hidden: BarState = INITIAL_BAR_STATE;
const pinnedHidden: BarState = { ...hidden, isPinned: true };
const visible: BarState = { ...pinnedHidden, isVisible: true };

const frameOf = (overrides: Partial<ScrollFrame> = {}): ScrollFrame => {
  const scrollY = overrides.scrollY ?? 1000;
  const previousScrollY = overrides.previousScrollY ?? 1000;
  return {
    scrollY,
    previousScrollY,
    hasScrolled: scrollY !== previousScrollY,
    anchorTop: -10,
    causes: quietCauses,
    isFocusInNav: false,
    isMenuOpen: false,
    isOnScreen: false,
    ...overrides,
  };
};

const scrollingUp = {
  previousScrollY: 1000,
  scrollY: 1000 - STICKY_NAV_SHOW_SCROLL_DISTANCE_PX,
};
const scrollingDown = { previousScrollY: 1000, scrollY: 1010 };

const applied = (frame: ScrollFrame, previous: BarState) => {
  const decision = decideScrollFrame(frame, previous);
  if (decision.kind !== 'apply')
    throw new Error('expected an applied decision');
  return decision;
};

describe('decideScrollFrame', () => {
  describe('showing the bar', () => {
    it('pins and shows the bar when scrolling up past the article start', () => {
      const { bar } = applied(frameOf(scrollingUp), hidden);

      expect(bar).toMatchObject({ isPinned: true, isVisible: true });
    });

    it.each([
      ['scrolling down', { ...scrollingDown, anchorTop: -10 }],
      ['not yet at the start of the article', { ...scrollingUp, anchorTop: 1 }],
      ['the page has no article start', { ...scrollingUp, anchorTop: null }],
    ])('does not pin the bar when %s', (_, overrides) => {
      const { bar } = applied(frameOf(overrides), hidden);

      expect(bar.isPinned).toBe(false);
    });
  });

  describe('leaving the pinned position', () => {
    it('stays pinned until the article start passes the exit buffer', () => {
      const atBuffer = frameOf({
        ...scrollingUp,
        anchorTop: STICKY_NAV_EXIT_BUFFER_PX,
      });
      const pastBuffer = frameOf({
        ...scrollingUp,
        anchorTop: STICKY_NAV_EXIT_BUFFER_PX + 1,
        causes: { ...quietCauses, isDeliberateScroll: true },
      });

      expect(applied(atBuffer, visible).bar.isPinned).toBe(true);
      expect(applied(pastBuffer, visible).bar.isPinned).toBe(false);
    });

    it('unpins at the page top even within the exit buffer', () => {
      const frame = frameOf({
        scrollY: 0,
        previousScrollY: 0,
        anchorTop: STICKY_NAV_EXIT_BUFFER_PX - 100,
      });

      expect(applied(frame, visible).bar.isPinned).toBe(false);
    });
  });

  describe('hiding the bar while scrolling down', () => {
    it('records the start of a downward scroll only while visible', () => {
      expect(
        applied(frameOf(scrollingDown), visible).bar.downwardScrollStartY,
      ).toBe(1000);
      expect(
        applied(frameOf(scrollingDown), pinnedHidden).bar.downwardScrollStartY,
      ).toBeNull();
    });

    it('keeps the bar until a downward scroll passes the hide distance', () => {
      const started = { ...visible, downwardScrollStartY: 1000 };
      const before = frameOf({
        previousScrollY: 1000,
        scrollY: 1000 + STICKY_NAV_HIDE_SCROLL_DISTANCE_PX - 1,
      });
      const after = frameOf({
        previousScrollY: 1000,
        scrollY: 1000 + STICKY_NAV_HIDE_SCROLL_DISTANCE_PX,
        causes: { ...quietCauses, isDeliberateScroll: true },
      });

      expect(applied(before, started).bar.isVisible).toBe(true);
      expect(applied(after, started).bar).toMatchObject({
        isPinned: true,
        isVisible: false,
      });
    });

    it('reveals a pinned bar and resets the downward scroll when scrolling up', () => {
      const started = { ...pinnedHidden, downwardScrollStartY: 1000 };

      // The upward start is kept once the bar is revealed.
      expect(applied(frameOf(scrollingUp), started).bar).toEqual({
        isPinned: true,
        isVisible: true,
        downwardScrollStartY: null,
        upwardScrollStartY: scrollingUp.previousScrollY,
      });
    });
  });

  // Pinning a bar and revealing one that is already pinned but hidden follow
  // the same rules, so each case runs against both starting states.
  describe.each([
    ['pinning the bar', hidden, false],
    ['revealing a pinned but hidden bar', pinnedHidden, true],
  ])('scroll distance needed for %s', (_, previous, isPinnedBelowDistance) => {
    const show = STICKY_NAV_SHOW_SCROLL_DISTANCE_PX;
    const movedUp = (distance: number, from = 1000) => ({
      previousScrollY: from,
      scrollY: from - distance,
    });
    const movedDown = (distance: number, from = 1000) => ({
      previousScrollY: from,
      scrollY: from + distance,
    });

    it('stays hidden when upward movement is below the show distance', () => {
      const { bar } = applied(frameOf(movedUp(show - 1)), previous);

      expect(bar).toMatchObject({
        isPinned: isPinnedBelowDistance,
        isVisible: false,
        upwardScrollStartY: 1000,
      });
    });

    it('appears when upward movement reaches the show distance', () => {
      const { bar } = applied(frameOf(movedUp(show)), previous);

      expect(bar).toMatchObject({ isPinned: true, isVisible: true });
    });

    it('accumulates small upward movements across successive frames', () => {
      const thirdOfShow = show / 3;
      const first = applied(frameOf(movedUp(thirdOfShow)), previous).bar;
      const second = applied(
        frameOf(movedUp(thirdOfShow, 1000 - thirdOfShow)),
        first,
      ).bar;
      const third = applied(
        frameOf(movedUp(show - 2 * thirdOfShow, 1000 - 2 * thirdOfShow)),
        second,
      ).bar;

      expect(first.isVisible).toBe(false);
      expect(second).toMatchObject({
        isVisible: false,
        upwardScrollStartY: 1000,
      });
      expect(third).toMatchObject({ isPinned: true, isVisible: true });
    });

    it('starts measuring again when the reader scrolls down in between', () => {
      const turnedY = 1000 - (show - 1);
      const first = applied(frameOf(movedUp(show - 1)), previous).bar;
      const afterDown = applied(frameOf(movedDown(1, turnedY)), first).bar;
      const resumed = applied(
        frameOf(movedUp(show - 1, turnedY + 1)),
        afterDown,
      ).bar;

      expect(afterDown.upwardScrollStartY).toBeNull();
      expect(resumed).toMatchObject({
        isPinned: isPinnedBelowDistance,
        isVisible: false,
        upwardScrollStartY: turnedY + 1,
      });
    });

    it('does not start measuring for focus-induced scrolling', () => {
      const latched = { ...quietCauses, isFocusNavigationLatched: true };
      const { bar } = applied(
        frameOf({ ...movedUp(show * 2), causes: latched }),
        previous,
      );

      expect(bar).toMatchObject({
        isPinned: isPinnedBelowDistance,
        isVisible: false,
        upwardScrollStartY: null,
      });
    });
  });

  describe('scroll movement while the bar is visible', () => {
    it('does not start measuring upward movement', () => {
      const { bar } = applied(frameOf(scrollingUp), visible);

      expect(bar).toMatchObject({
        isVisible: true,
        upwardScrollStartY: null,
      });
    });

    it('stays visible after minor downward movement followed by upward movement', () => {
      const downDistance = STICKY_NAV_HIDE_SCROLL_DISTANCE_PX - 1;
      const afterDown = applied(
        frameOf({ previousScrollY: 1000, scrollY: 1000 + downDistance }),
        visible,
      ).bar;
      const afterUp = applied(
        frameOf({
          previousScrollY: 1000 + downDistance,
          scrollY: 1000 + downDistance - 1,
        }),
        afterDown,
      ).bar;

      expect(afterDown).toMatchObject({
        isVisible: true,
        downwardScrollStartY: 1000,
      });
      expect(afterUp).toMatchObject({
        isVisible: true,
        downwardScrollStartY: null,
        upwardScrollStartY: null,
      });
    });
  });

  describe('when focus may have caused the scroll', () => {
    const latched = { ...quietCauses, isFocusNavigationLatched: true };

    it('ignores scroll direction while the latch is set', () => {
      const { bar } = applied(
        frameOf({ ...scrollingUp, causes: latched }),
        hidden,
      );
      const down = applied(
        frameOf({ ...scrollingDown, causes: latched }),
        visible,
      );

      expect(bar.isPinned).toBe(false);
      expect(down.bar.downwardScrollStartY).toBeNull();
    });

    it('holds an on-screen bar past the exit point while latched with focus inside', () => {
      const frame = frameOf({
        ...scrollingUp,
        anchorTop: STICKY_NAV_EXIT_BUFFER_PX + 1,
        causes: latched,
        isFocusInNav: true,
        isOnScreen: true,
      });

      expect(applied(frame, visible).bar).toMatchObject({
        isPinned: true,
        isVisible: true,
      });
    });

    it.each([
      ['focus is outside the bar', { isFocusInNav: false, isOnScreen: true }],
      ['it is not on screen', { isFocusInNav: true, isOnScreen: false }],
    ])('does not hold the bar when %s', (_, overrides) => {
      const frame = frameOf({
        scrollY: 1000,
        previousScrollY: 1000,
        anchorTop: STICKY_NAV_EXIT_BUFFER_PX + 1,
        causes: latched,
        ...overrides,
      });

      expect(applied(frame, visible).bar.isPinned).toBe(false);
    });

    it('keeps a pinned bar pinned (not necessarily visible) while focus settles', () => {
      const frame = frameOf({
        anchorTop: STICKY_NAV_EXIT_BUFFER_PX + 1,
        causes: { ...quietCauses, isFocusSettling: true },
      });

      expect(applied(frame, pinnedHidden).bar).toMatchObject({
        isPinned: true,
        isVisible: false,
      });
    });

    it('keeps an on-screen bar visible while focus settles, whatever the scroll', () => {
      const frame = frameOf({
        ...scrollingDown,
        anchorTop: STICKY_NAV_EXIT_BUFFER_PX + 1,
        causes: { ...quietCauses, isFocusSettling: true },
        isOnScreen: true,
      });
      const started = { ...visible, downwardScrollStartY: 900 };

      expect(applied(frame, started).bar).toMatchObject({
        isPinned: true,
        isVisible: true,
      });
    });

    // The scroll handler has just decided to hide the bar, but its phase
    // hasn't moved on yet, so it is still `onScreen` when focus arrives.
    describe('rescuing a bar that was just told to hide', () => {
      const settling = { ...quietCauses, isFocusSettling: true };
      const frame = (isOnScreen: boolean) =>
        frameOf({
          scrollY: 0,
          previousScrollY: 0,
          anchorTop: STICKY_NAV_EXIT_BUFFER_PX + 1,
          causes: settling,
          isOnScreen,
        });

      it('pins and shows it again while it is still on screen', () => {
        expect(applied(frame(true), hidden).bar).toMatchObject({
          isPinned: true,
          isVisible: true,
        });
      });

      it('leaves it alone once it is off screen', () => {
        expect(applied(frame(false), hidden).bar).toMatchObject({
          isPinned: false,
          isVisible: false,
        });
      });
    });
  });

  describe('deferring an unpin that nothing deliberate explains (Safari)', () => {
    const scrolledToTop = {
      scrollY: 0,
      previousScrollY: 450,
      anchorTop: STICKY_NAV_EXIT_BUFFER_PX + 1,
      isOnScreen: true,
    };

    it('defers, keeping the bar as it is', () => {
      const decision = decideScrollFrame(frameOf(scrolledToTop), visible);

      expect(decision).toEqual({ kind: 'deferUnpin', bar: visible });
    });

    it('records the start of a downward scroll while deferring', () => {
      const decision = decideScrollFrame(
        frameOf({ ...scrolledToTop, ...scrollingDown }),
        visible,
      );

      expect(decision).toEqual({
        kind: 'deferUnpin',
        bar: { ...visible, downwardScrollStartY: 1000 },
      });
    });

    it('clears a retained upward start when the deferred scroll is downward', () => {
      const retained = { ...visible, upwardScrollStartY: 1000 };
      const decision = decideScrollFrame(
        frameOf({ ...scrolledToTop, ...scrollingDown }),
        retained,
      );

      expect(decision).toEqual({
        kind: 'deferUnpin',
        bar: { ...visible, downwardScrollStartY: 1000 },
      });
    });

    it.each([
      [
        'the reader scrolled deliberately',
        { causes: { ...quietCauses, isDeliberateScroll: true } },
      ],
      ['the page did not move', { previousScrollY: 0 }],
      ['the bar is not on screen', { isOnScreen: false }],
    ])('does not defer when %s', (_, overrides) => {
      const decision = decideScrollFrame(
        frameOf({ ...scrolledToTop, ...overrides }),
        visible,
      );

      expect(decision.kind).toBe('apply');
    });

    it('does not defer when the bar was not visible', () => {
      const decision = decideScrollFrame(frameOf(scrolledToTop), pinnedHidden);

      expect(decision.kind).toBe('apply');
    });
  });

  describe('actions the caller takes', () => {
    const pastExit = STICKY_NAV_EXIT_BUFFER_PX + 1;
    const deliberate = { ...quietCauses, isDeliberateScroll: true };

    it('closes the menu and resets the row when a visible bar unpins', () => {
      const decision = applied(
        frameOf({ ...scrollingUp, anchorTop: pastExit, causes: deliberate }),
        visible,
      );

      expect(decision).toMatchObject({
        closeMenu: true,
        resetSecondaryScroll: true,
      });
    });

    it('closes the menu and resets the row when a pinned bar is scrolled away', () => {
      const started = { ...visible, downwardScrollStartY: 900 };
      const decision = applied(
        frameOf({
          previousScrollY: 1000,
          scrollY: 1000 + STICKY_NAV_HIDE_SCROLL_DISTANCE_PX,
          causes: deliberate,
        }),
        started,
      );

      expect(decision).toMatchObject({
        bar: { isPinned: true, isVisible: false },
        closeMenu: true,
        resetSecondaryScroll: true,
      });
    });

    it('closes the menu without resetting the row when a hidden pinned bar unpins', () => {
      const decision = applied(
        frameOf({ ...scrollingUp, anchorTop: pastExit, causes: deliberate }),
        pinnedHidden,
      );

      expect(decision).toMatchObject({
        bar: { isPinned: false },
        closeMenu: true,
        resetSecondaryScroll: false,
      });
    });

    it('closes the menu when the bar appears with it open, but not with it closed', () => {
      const open = applied(
        frameOf({ ...scrollingUp, isMenuOpen: true }),
        hidden,
      );
      const closed = applied(
        frameOf({ ...scrollingUp, isMenuOpen: false }),
        hidden,
      );

      expect(open).toMatchObject({
        closeMenu: true,
        resetSecondaryScroll: false,
      });
      expect(closed.closeMenu).toBe(false);
    });

    it('does not close the menu when the bar is rescued by focus', () => {
      const decision = applied(
        frameOf({
          scrollY: 0,
          previousScrollY: 0,
          anchorTop: pastExit,
          causes: { ...quietCauses, isFocusSettling: true },
          isOnScreen: true,
          isMenuOpen: true,
        }),
        hidden,
      );

      expect(decision).toMatchObject({
        bar: { isVisible: true },
        closeMenu: false,
        resetSecondaryScroll: false,
      });
    });

    it('takes no action while the bar stays visible', () => {
      const decision = applied(
        frameOf({ ...scrollingUp, isMenuOpen: true }),
        visible,
      );

      expect(decision).toMatchObject({
        bar: { isPinned: true, isVisible: true },
        closeMenu: false,
        resetSecondaryScroll: false,
      });
    });
  });
});

describe('scroll causes', () => {
  it('latches and opens the settle window on a focus move, keeping the deliberate window', () => {
    const afterDeliberateInput = deliberateInput(NOW);

    expect(focusMoved(afterDeliberateInput, NOW + 10)).toEqual({
      isFocusNavigationLatched: true,
      focusSettleUntil: NOW + 10 + FOCUS_SETTLE_MS,
      deliberateUntil: NOW + DELIBERATE_SCROLL_WINDOW_MS,
    });
  });

  it('releases the latch and the settle window on deliberate input', () => {
    expect(deliberateInput(NOW + 10)).toEqual({
      isFocusNavigationLatched: false,
      focusSettleUntil: 0,
      deliberateUntil: NOW + 10 + DELIBERATE_SCROLL_WINDOW_MS,
    });
  });

  it('opens the settle window without latching', () => {
    const causes = startFocusSettle(INITIAL_SCROLL_CAUSES, NOW);

    expect(causes.isFocusNavigationLatched).toBe(false);
    expect(isFocusSettling(causes, NOW)).toBe(true);
  });

  it('stops settling when the window ends, but never unlatches on its own', () => {
    const causes = focusMoved(INITIAL_SCROLL_CAUSES, NOW);
    const later = observeScrollFrame(
      causes,
      NOW + FOCUS_SETTLE_MS,
      false,
    ).frame;
    const muchLater = observeScrollFrame(causes, NOW + 3_600_000, false).frame;

    expect(later).toMatchObject({
      isFocusNavigationLatched: true,
      isFocusSettling: false,
    });
    expect(muchLater.isFocusNavigationLatched).toBe(true);
  });

  describe('observing a frame', () => {
    const deliberate = deliberateInput(NOW);

    it('renews the deliberate window while the page keeps moving', () => {
      const frameTime = NOW + DELIBERATE_SCROLL_WINDOW_MS - 1;
      const { causes, frame } = observeScrollFrame(deliberate, frameTime, true);

      expect(frame.isDeliberateScroll).toBe(true);
      expect(causes.deliberateUntil).toBe(
        frameTime + DELIBERATE_SCROLL_WINDOW_MS,
      );
    });

    it('does not renew the window when the page did not move', () => {
      const { causes } = observeScrollFrame(deliberate, NOW + 1, false);

      expect(causes).toEqual(deliberate);
    });

    it('does not revive a window that has already ended', () => {
      const { causes, frame } = observeScrollFrame(
        deliberate,
        NOW + DELIBERATE_SCROLL_WINDOW_MS,
        true,
      );

      expect(frame.isDeliberateScroll).toBe(false);
      expect(causes).toEqual(deliberate);
    });
  });
});
