import { Resonance } from '@bbc/resonance';
import type { ResonanceBeaconConfig } from '../../types';
import initialiseLiteResonance from '.';

jest.mock('@bbc/resonance', () => ({
  Resonance: {
    initialise: jest.fn(),
  },
}));

type MockObserver = {
  callback: IntersectionObserverCallback;
  observe: jest.Mock;
  unobserve: jest.Mock;
  trigger: (target: Element, isIntersecting: boolean) => void;
};

const resonanceParams = {
  resonanceProperties: { mode: 'test' },
  baseProperties: {
    app: { name: 'news', type: 'responsive' },
    destination: 'NEWS_LANGUAGES_TEST',
    pageName: 'arabic.articles.test.page',
    producer: 'NEWS',
    siteId: 12345,
  },
  pageviewProperties: {
    contentId: 'urn:bbc:test',
    contentType: 'article',
    language: 'ar',
  },
} as ResonanceBeaconConfig;

describe('Lite Resonance adapter', () => {
  let observers: MockObserver[];
  let viewabilityEvents: CustomEvent[];

  beforeEach(() => {
    jest.useFakeTimers();
    observers = [];
    viewabilityEvents = [];

    document.body.innerHTML = '';
    document.addEventListener('viewability', event => {
      viewabilityEvents.push(event as CustomEvent);
    });

    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: jest.fn(() => ({ matches: false })),
    });

    class TestIntersectionObserver {
      callback: IntersectionObserverCallback;

      observe = jest.fn();

      unobserve = jest.fn();

      constructor(callback: IntersectionObserverCallback) {
        this.callback = callback;
        const observer = this as unknown as MockObserver;
        observer.trigger = (target: Element, isIntersecting: boolean) => {
          callback(
            [
              {
                isIntersecting,
                target,
              } as IntersectionObserverEntry,
            ],
            observer as unknown as IntersectionObserver,
          );
        };
        observers.push(observer);
      }
    }

    // @ts-expect-error test replacement for the browser API
    global.IntersectionObserver = TestIntersectionObserver;
  });

  afterEach(() => {
    jest.clearAllMocks();
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  it('initialises the official Resonance package and forwards static views', () => {
    const element = document.createElement('div');
    element.setAttribute(
      'data-static-resonance-view',
      JSON.stringify({
        event: {
          action: 'view',
          grouping: 'arabic.articles.test.page',
          subcategory: 'most-read',
        },
        experience: {
          globalPlatform: 'lite',
        },
        group: {
          name: 'article',
        },
        item: {
          name: 'most-read',
        },
      }),
    );
    document.body.appendChild(element);

    initialiseLiteResonance(resonanceParams, 'article');

    expect(Resonance.initialise).toHaveBeenCalledWith(
      resonanceParams.resonanceProperties,
      resonanceParams.baseProperties,
      resonanceParams.pageviewProperties,
    );

    observers.at(-1)?.trigger(element, true);
    jest.advanceTimersByTime(1000);

    const viewEvent = viewabilityEvents.find(
      event => event.detail.event.subcategory === 'most-read',
    );

    expect(viewEvent?.detail).toMatchObject({
      event: {
        action: 'view',
        category: 'viewability',
        subcategory: 'most-read',
      },
      experience: {
        breakpoint: 'desktop',
        globalPlatform: 'lite',
      },
    });
  });

  it('forwards static clicks as Resonance viewability events', () => {
    const element = document.createElement('a');
    element.setAttribute(
      'data-static-resonance-click',
      JSON.stringify({
        event: {
          action: 'select',
          grouping: 'arabic.articles.test.page',
          subcategory: 'most-read',
        },
        experience: {
          globalPlatform: 'lite',
        },
        group: {
          name: 'article',
        },
        item: {
          name: 'most-read',
        },
      }),
    );
    document.body.appendChild(element);

    initialiseLiteResonance(resonanceParams, 'article');
    element.dispatchEvent(new MouseEvent('click', { bubbles: true }));

    const clickEvent = viewabilityEvents.find(
      event => event.detail.event.action === 'select',
    );

    expect(clickEvent?.detail).toMatchObject({
      event: {
        action: 'select',
        category: 'viewability',
        subcategory: 'most-read',
      },
    });
  });
});
