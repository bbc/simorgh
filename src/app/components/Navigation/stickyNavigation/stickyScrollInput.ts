type KeyInput = Pick<
  KeyboardEvent,
  'key' | 'altKey' | 'ctrlKey' | 'metaKey' | 'shiftKey'
>;

// Tab with Ctrl, Alt or Cmd switches browser tabs or apps rather than moving
// focus around the page. Shift+Tab is included: it moves focus backwards.
export const isTabNavigationKey = ({
  key,
  altKey,
  ctrlKey,
  metaKey,
}: KeyInput) => key === 'Tab' && !altKey && !ctrlKey && !metaKey;

const SCROLL_KEYS = [
  'ArrowUp',
  'ArrowDown',
  'PageUp',
  'PageDown',
  'Home',
  'End',
  ' ',
];
const CTRL_SCROLL_KEYS = ['Home', 'End'];
const META_SCROLL_KEYS = ['ArrowUp', 'ArrowDown'];

// Ctrl+Home/End and Cmd+Up/Down jump to the ends of the page and Shift+Space
// scrolls up. Other modified keys do something else, such as navigating
// history or extending a text selection.
export const isPageScrollKey = ({
  key,
  altKey,
  ctrlKey,
  metaKey,
  shiftKey,
}: KeyInput) =>
  SCROLL_KEYS.includes(key) &&
  !altKey &&
  (!ctrlKey || CTRL_SCROLL_KEYS.includes(key)) &&
  (!metaKey || META_SCROLL_KEYS.includes(key)) &&
  (!shiftKey || key === ' ');

// Typing in a field, moving through a select, or activating a button with
// Space is the control's own use of the key, not the reader scrolling.
export const targetHandlesKey = (target: EventTarget | null, key: string) =>
  target instanceof HTMLElement &&
  Boolean(
    target.isContentEditable ||
      target.closest('input, textarea, select') ||
      (key === ' ' && target.closest('button, [role="button"]')),
  );

// Horizontal wheel gestures in the navigation rows scroll the row, not the page.
export const isPageScrollWheel = (
  { deltaX, deltaY }: Pick<WheelEvent, 'deltaX' | 'deltaY'>,
  isInsideNavigation: boolean,
) =>
  deltaY !== 0 && !(isInsideNavigation && Math.abs(deltaX) > Math.abs(deltaY));

// A drag that is stationary or mostly horizontal isn't scrolling the page.
export const isVerticalDrag = (
  start: { x: number; y: number },
  touch: { clientX: number; clientY: number },
) =>
  touch.clientY !== start.y &&
  Math.abs(touch.clientX - start.x) <= Math.abs(touch.clientY - start.y);
