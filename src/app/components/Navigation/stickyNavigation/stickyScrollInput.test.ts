import {
  isPageScrollKey,
  isPageScrollWheel,
  isTabNavigationKey,
  isVerticalDrag,
  targetHandlesKey,
} from './stickyScrollInput';

const noModifiers = {
  altKey: false,
  ctrlKey: false,
  metaKey: false,
  shiftKey: false,
};
const keyOf = (key: string, modifiers: Partial<typeof noModifiers> = {}) => ({
  key,
  ...noModifiers,
  ...modifiers,
});

describe('isTabNavigationKey', () => {
  it.each([
    ['Tab', keyOf('Tab')],
    ['Shift+Tab', keyOf('Tab', { shiftKey: true })],
  ])('accepts %s', (_, event) => {
    expect(isTabNavigationKey(event)).toBe(true);
  });

  it.each([
    ['Ctrl+Tab', keyOf('Tab', { ctrlKey: true })],
    ['Alt+Tab', keyOf('Tab', { altKey: true })],
    ['Cmd+Tab', keyOf('Tab', { metaKey: true })],
    ['another key', keyOf('Enter')],
  ])('rejects %s', (_, event) => {
    expect(isTabNavigationKey(event)).toBe(false);
  });
});

describe('isPageScrollKey', () => {
  it.each([
    ['ArrowUp', keyOf('ArrowUp')],
    ['PageDown', keyOf('PageDown')],
    ['Space', keyOf(' ')],
    ['Shift+Space', keyOf(' ', { shiftKey: true })],
    ['Ctrl+Home', keyOf('Home', { ctrlKey: true })],
    ['Ctrl+End', keyOf('End', { ctrlKey: true })],
    ['Cmd+ArrowUp', keyOf('ArrowUp', { metaKey: true })],
    ['Cmd+ArrowDown', keyOf('ArrowDown', { metaKey: true })],
  ])('treats %s as scrolling the page', (_, event) => {
    expect(isPageScrollKey(event)).toBe(true);
  });

  it.each([
    ['a letter', keyOf('a')],
    ['ArrowLeft', keyOf('ArrowLeft')],
    ['Shift+ArrowDown', keyOf('ArrowDown', { shiftKey: true })],
    ['Ctrl+ArrowDown', keyOf('ArrowDown', { ctrlKey: true })],
    ['Cmd+Home', keyOf('Home', { metaKey: true })],
    ['Alt+ArrowUp', keyOf('ArrowUp', { altKey: true })],
    ['Ctrl+Cmd+Home', keyOf('Home', { ctrlKey: true, metaKey: true })],
  ])('does not treat %s as scrolling the page', (_, event) => {
    expect(isPageScrollKey(event)).toBe(false);
  });
});

describe('targetHandlesKey', () => {
  const element = (html: string) => {
    const host = document.createElement('div');
    host.innerHTML = html;
    return host.firstElementChild as HTMLElement;
  };

  it.each([
    ['an input', '<input />'],
    ['a textarea', '<textarea></textarea>'],
    ['a select', '<select><option>one</option></select>'],
  ])('is true for any key in %s', (_, html) => {
    expect(targetHandlesKey(element(html), 'ArrowDown')).toBe(true);
  });

  it('is true for any key in an editable element', () => {
    const editable = element('<div></div>');
    Object.defineProperty(editable, 'isContentEditable', { value: true });

    expect(targetHandlesKey(editable, 'ArrowDown')).toBe(true);
  });

  it.each([
    ['a button', '<button>menu</button>'],
    ['an element with role=button', '<div role="button">menu</div>'],
  ])('is true for Space on %s, but not for other keys', (_, html) => {
    expect(targetHandlesKey(element(html), ' ')).toBe(true);
    expect(targetHandlesKey(element(html), 'ArrowDown')).toBe(false);
  });

  it('is true for Space on an element inside a button', () => {
    const inner = element('<button><span>menu</span></button>').firstChild;

    expect(targetHandlesKey(inner as HTMLElement, ' ')).toBe(true);
  });

  it.each([
    ['a link', element('<a href="/">link</a>')],
    ['a plain element', element('<div></div>')],
    ['no target', null],
    ['the window', window],
  ])('is false for Space on %s', (_, target) => {
    expect(targetHandlesKey(target, ' ')).toBe(false);
  });
});

describe('isPageScrollWheel', () => {
  it('counts a vertical wheel as scrolling the page, inside or outside the navigation', () => {
    expect(isPageScrollWheel({ deltaX: 0, deltaY: 80 }, true)).toBe(true);
    expect(isPageScrollWheel({ deltaX: 0, deltaY: -80 }, false)).toBe(true);
  });

  it('ignores a wheel with no vertical movement, wherever it happens', () => {
    expect(isPageScrollWheel({ deltaX: 80, deltaY: 0 }, true)).toBe(false);
    expect(isPageScrollWheel({ deltaX: 80, deltaY: 0 }, false)).toBe(false);
  });

  it('ignores a mostly horizontal wheel only inside the navigation', () => {
    expect(isPageScrollWheel({ deltaX: 80, deltaY: 10 }, true)).toBe(false);
    expect(isPageScrollWheel({ deltaX: 80, deltaY: 10 }, false)).toBe(true);
  });

  it('counts equal horizontal and vertical movement as scrolling the page', () => {
    expect(isPageScrollWheel({ deltaX: 40, deltaY: 40 }, true)).toBe(true);
  });
});

describe('isVerticalDrag', () => {
  const start = { x: 100, y: 100 };

  it.each([
    ['vertical', { clientX: 100, clientY: 20 }, true],
    ['mostly vertical', { clientX: 90, clientY: 20 }, true],
    ['horizontal', { clientX: 20, clientY: 100 }, false],
    ['mostly horizontal', { clientX: 20, clientY: 90 }, false],
    ['stationary', { clientX: 100, clientY: 100 }, false],
    ['equally horizontal and vertical', { clientX: 60, clientY: 60 }, true],
  ])('treats a %s drag correctly', (_, touch, expected) => {
    expect(isVerticalDrag(start, touch)).toBe(expected);
  });
});
