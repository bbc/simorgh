import { Resonance } from '@bbc/resonance';
import type { ResonanceBeaconConfig } from '../../types';
import type { ResonanceEventModel } from '../../resonance/types';
import initialiseLiteResonance from '.';

jest.mock('@bbc/resonance', () => ({
  Resonance: { initialise: jest.fn() },
}));

const resonanceParams = {
  resonanceProperties: { mode: 'test' },
  baseProperties: { pageName: 'arabic.articles.test.page' },
  pageviewProperties: { contentId: 'urn:bbc:test' },
} as unknown as ResonanceBeaconConfig;

const buildEvent = (
  overrides: Partial<ResonanceEventModel> = {},
): ResonanceEventModel => ({
  event: { action: 'view', subcategory: 'most-read' },
  experience: { breakpoint: 'desktop', globalPlatform: 'lite' },
  group: { name: 'article' },
  item: { name: 'most-read' },
  ...overrides,
});

const addElement = (tag: string, attribute: string, event: unknown) => {
  const element = document.createElement(tag);
  element.setAttribute(attribute, JSON.stringify(event));
  document.body.appendChild(element);
  return element;
};

describe('initialiseLiteResonance', () => {
  let observerCallback: IntersectionObserverCallback;
  let observerOptions: IntersectionObserverInit | undefined;
  let dispatchedEvents: ResonanceEventModel[];
  const recordEvent = (event: Event) =>
    dispatchedEvents.push((event as CustomEvent).detail);

  const intersect = (isIntersecting: boolean) =>
    observerCallback(
      [{ isIntersecting } as IntersectionObserverEntry],
      {} as IntersectionObserver,
    );

  beforeEach(() => {
    jest.useFakeTimers();
    document.body.innerHTML = '';
    dispatchedEvents = [];
    document.addEventListener('viewability', recordEvent);

    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: jest.fn(() => ({ matches: false })),
    });

    global.IntersectionObserver = jest.fn((callback, options) => {
      observerCallback = callback;
      observerOptions = options;
      return { observe: jest.fn(), disconnect: jest.fn() };
    }) as unknown as typeof IntersectionObserver;
  });

  afterEach(() => {
    document.removeEventListener('viewability', recordEvent);
    jest.clearAllMocks();
    jest.useRealTimers();
  });

  it('initialises the Resonance package with the page params', () => {
    initialiseLiteResonance({ resonanceParams });

    expect(Resonance.initialise).toHaveBeenCalledWith(
      resonanceParams.resonanceProperties,
      resonanceParams.baseProperties,
      resonanceParams.pageviewProperties,
    );
  });

  it('forwards a view event once the element has been in view for a second', () => {
    addElement('div', 'data-static-resonance-view', buildEvent());

    initialiseLiteResonance({ resonanceParams });
    intersect(true);
    jest.advanceTimersByTime(999);
    expect(dispatchedEvents).toHaveLength(0);

    jest.advanceTimersByTime(1);
    expect(dispatchedEvents).toHaveLength(1);
    expect(dispatchedEvents[0].event.subcategory).toBe('most-read');
  });

  it('does not forward a view event if the element leaves the viewport first', () => {
    addElement('div', 'data-static-resonance-view', buildEvent());

    initialiseLiteResonance({ resonanceParams });
    intersect(true);
    jest.advanceTimersByTime(500);
    intersect(false);
    jest.advanceTimersByTime(1000);

    expect(dispatchedEvents).toHaveLength(0);
  });

  it('uses the pixel threshold from the event when observing', () => {
    addElement(
      'div',
      'data-static-resonance-view',
      buildEvent({ event: { action: 'view', pixelThreshold: 0.8 } }),
    );

    initialiseLiteResonance({ resonanceParams });

    expect(observerOptions).toEqual({ threshold: 0.8 });
  });

  it('forwards always-in-view events without waiting for the viewport', () => {
    const element = addElement(
      'div',
      'data-static-resonance-view',
      buildEvent(),
    );
    element.setAttribute('data-static-resonance-always-in-view', 'true');

    initialiseLiteResonance({ resonanceParams });
    jest.advanceTimersByTime(1000);

    expect(IntersectionObserver).not.toHaveBeenCalled();
    expect(dispatchedEvents).toHaveLength(1);
  });

  it('sets the breakpoint from the viewport rather than the server value', () => {
    (window.matchMedia as jest.Mock).mockReturnValue({ matches: true });
    addElement('a', 'data-static-resonance-click', buildEvent());

    initialiseLiteResonance({ resonanceParams });
    document.querySelector('a')?.click();

    expect(dispatchedEvents[0].experience.breakpoint).toBe('mobile');
  });

  it('forwards click events and fills in the link from the anchor', () => {
    const anchor = addElement('a', 'data-static-resonance-click', buildEvent());
    anchor.setAttribute('href', 'https://www.bbc.com/arabic/articles/c1');
    anchor.addEventListener('click', event => event.preventDefault());

    initialiseLiteResonance({ resonanceParams });
    anchor.click();

    expect(dispatchedEvents[0].item.link).toBe(
      'https://www.bbc.com/arabic/articles/c1',
    );
  });

  it('ignores clicks on elements that have no Resonance data', () => {
    const anchor = document.createElement('a');
    document.body.appendChild(anchor);

    initialiseLiteResonance({ resonanceParams });
    anchor.click();

    expect(dispatchedEvents).toHaveLength(0);
  });

  it('sends the connection type event with the effective network type', () => {
    Object.defineProperty(navigator, 'connection', {
      configurable: true,
      value: { effectiveType: '3g' },
    });

    initialiseLiteResonance({
      resonanceParams,
      connectionTypeEvent: buildEvent({
        event: { action: 'view', subcategory: 'network-effective-type' },
      }),
    });

    expect(dispatchedEvents[0]).toMatchObject({
      event: { subcategory: 'network-effective-type' },
      item: { label: '3g', name: '3g' },
    });
  });

  it('does not send a connection type event when none is provided', () => {
    initialiseLiteResonance({ resonanceParams });

    expect(dispatchedEvents).toHaveLength(0);
  });
});
