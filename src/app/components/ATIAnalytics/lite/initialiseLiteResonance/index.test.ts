import type { ResonanceBeaconConfig } from '../../types';
import initialiseLiteResonance from '.';

type BagRequest = {
  [key: string]: unknown;
  events: Record<string, unknown>[];
};

type MockObserver = {
  callback: IntersectionObserverCallback;
  observe: jest.Mock;
  unobserve: jest.Mock;
  trigger: (isIntersecting: boolean) => void;
};

const evaluateStringifiedScript = () => {
  // eslint-disable-next-line no-new-func
  return new Function(
    `return (${initialiseLiteResonance.toString()})`,
  )() as typeof initialiseLiteResonance;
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

const readBlob = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsText(blob);
  });

const bagMetadataKey = 'bag_metadata';
const eventCategoryKey = 'event_category';

const getRequests = async (sendBeacon: jest.Mock) =>
  Promise.all(
    (sendBeacon.mock.calls as [string, Blob][]).map(async ([, blob]) =>
      JSON.parse(await readBlob(blob)),
    ),
  );

describe('Lite Resonance standalone script', () => {
  let sendBeacon: jest.Mock;
  let observers: MockObserver[];

  beforeEach(() => {
    jest.useFakeTimers();
    sendBeacon = jest.fn();
    observers = [];

    document.body.innerHTML = '';
    document.title = 'Test page';
    Object.defineProperty(navigator, 'sendBeacon', {
      configurable: true,
      value: sendBeacon,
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
        observer.trigger = (isIntersecting: boolean) => {
          callback(
            [
              {
                isIntersecting,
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
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  it('sends a page-display BAG request with Resonance metadata', async () => {
    const script = evaluateStringifiedScript();

    script(resonanceParams, 'article');

    const requests = (await getRequests(sendBeacon)) as BagRequest[];
    const pageviewRequest = requests.find(
      request =>
        (request[bagMetadataKey] as Record<string, unknown>)[
          eventCategoryKey
        ] === 'page-view',
    );

    expect(pageviewRequest).toMatchObject({
      bag_metadata: {
        client_name: 'news',
        collection_library_name: '@bbc/resonance-lib',
        collection_library_version: '2.10.0',
        event_category: 'page-view',
      },
      events: [
        {
          app_name: 'news',
          app_type: 'responsive',
          destination: 'NEWS_LANGUAGES_TEST',
          event_name: 'page.display',
          page_name: 'arabic.articles.test.page',
          page_title: 'Test page',
          producer: 'NEWS',
          url: 'http://localhost/',
        },
      ],
    });
  });

  it('sends a static component view to BAG after the dwell period', async () => {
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

    const script = evaluateStringifiedScript();
    script(resonanceParams, 'article');
    sendBeacon.mockClear();

    observers[0].trigger(true);
    jest.advanceTimersByTime(1000);

    const requests = (await getRequests(sendBeacon)) as BagRequest[];
    expect(requests.length).toBeGreaterThan(0);
    expect(requests[0]).toMatchObject({
      bag_metadata: {
        event_category: 'viewability',
      },
      events: [
        {
          event: {
            action: 'view',
            category: 'viewability',
            subcategory: 'most-read',
          },
          event_name: 'viewability.most-read.view',
          group: {
            name: 'article',
          },
          item: {
            name: 'most-read',
          },
        },
      ],
    });
  });
});
