import { useEffect, type RefObject } from 'react';
import {
  FOCUSABLE_ITEMS_SELECTOR,
  STICKY_NAV_TAB_STOP_SELECTOR,
} from '../config';

type UseStickyAccessibilityProps = {
  isVisible: boolean;
  isOpen: boolean;
  height: number;
  navRef: RefObject<HTMLDivElement | null>;
  dropDownNavRef: RefObject<HTMLDivElement | null>;
};

/**
 * Keeps focused content from being hidden behind the pinned bar, and keeps
 * the bar's own controls reachable by keyboard.
 */
const useStickyAccessibility = ({
  isVisible,
  isOpen,
  height,
  navRef,
  dropDownNavRef,
}: UseStickyAccessibilityProps) => {
  useEffect(() => {
    const { documentElement } = document;
    documentElement.style.scrollPaddingTop = isVisible ? `${height}px` : '';
    return () => {
      documentElement.style.scrollPaddingTop = '';
    };
  }, [isVisible, height]);

  // scrollPaddingTop only helps elements that scroll into view. One already
  // on screen can sit behind the bar when focused, so scroll it clear. The
  // scroll event arrives after every `focusin` handler, so their order doesn't
  // matter.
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
  }, [isVisible, height, navRef]);

  // The bar's controls stay reachable by Tab, but dropdown links only while
  // the menu is open, and the scrollable row wrappers never. Reachable
  // controls get an explicit tabindex="0" because, depending on its "Press
  // Tab to highlight each item" setting, Safari skips plain links without one.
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
  }, [isVisible, isOpen, navRef, dropDownNavRef]);
};

export default useStickyAccessibility;
