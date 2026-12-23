/* eslint-disable max-classes-per-file, @typescript-eslint/no-empty-function, no-script-url -- XHR/IntersectionObserver test doubles and unsafe-URL fixtures */
import { use } from 'react';
import { Helmet } from 'react-helmet';
import moment from 'moment-timezone';
import { Linter } from 'eslint';
import { render } from '#app/components/react-testing-library-with-providers';
import { ServiceContext } from '#app/contexts/ServiceContext';
import services from '#app/lib/config/services/loadableConfig';
import type { ServiceConfig } from '#app/models/types/serviceConfig';
import type { Services, Variants } from '#app/models/types/global';
import getDayAndMonthFormat from '#app/lib/utilities/getDayAndMonthFormat';
import jalaali from 'jalaali-js';
import 'moment/locale/fa';
import '#app/lib/locales/moment/ps';
import '#app/lib/locales/moment/pcm';
import LiteOnwardJourney, { LiteOnwardJourneyScripts } from '.';
import type { LiteOnwardJourneyKind } from './types';

class MockRequest {
  static instances: MockRequest[] = [];

  static sendFailure: Error | undefined;

  readyState = 0;

  status = 0;

  responseText = '';

  timeout = 0;

  url = '';

  onreadystatechange: () => void = () => {};

  onerror: () => void = () => {};

  ontimeout: () => void = () => {};

  onabort: () => void = () => {};

  open = jest.fn((_method: string, url: string) => {
    this.url = url;
  });

  send = jest.fn(() => {
    if (MockRequest.sendFailure) throw MockRequest.sendFailure;
  });

  constructor() {
    MockRequest.instances.push(this);
  }

  respond(status: number, responseText: string) {
    this.status = status;
    this.responseText = responseText;
    this.readyState = 4;
    this.onreadystatechange();
  }
}

class MockIntersectionObserver {
  static instances: MockIntersectionObserver[] = [];

  targets: Element[] = [];

  unobserved: Element[] = [];

  constructor(
    public callback: (entries: Partial<IntersectionObserverEntry>[]) => void,
  ) {
    MockIntersectionObserver.instances.push(this);
  }

  observe = (target: Element) => {
    this.targets.push(target);
  };

  unobserve = (target: Element) => {
    this.unobserved.push(target);
  };

  intersect() {
    this.callback(
      this.targets.map(target => ({ target, isIntersecting: true })),
    );
  }
}

type Journey = { kind: LiteOnwardJourneyKind; articleId?: string };

const CURRENT_ARTICLE = 'c1111111111o';

const getScript = () => {
  const { scriptTags } = Helmet.peek() as {
    scriptTags: { innerHTML?: string }[];
  };
  const script = scriptTags.find(tag => tag.innerHTML)?.innerHTML;
  if (!script) throw new Error('No Lite onward journey script');
  return script;
};

const runScript = (script: string) => {
  // eslint-disable-next-line no-new-func
  new Function(script)();
};

const flag = 'liteOnwardJourneysStarted';

const mounted: Array<() => void> = [];

const resetPage = () => {
  mounted.splice(0).forEach(unmount => unmount());
  MockRequest.instances = [];
  delete (window as unknown as Record<string, unknown>)[flag];
};

const setup = ({
  journeys,
  service = 'news',
  variant,
  run = true,
}: {
  journeys: Journey[];
  service?: Services;
  variant?: Variants;
  run?: boolean;
}) => {
  const view = render(
    <>
      {journeys.map(({ kind, articleId = CURRENT_ARTICLE }) => (
        <LiteOnwardJourney key={kind} kind={kind} articleId={articleId} />
      ))}
      <LiteOnwardJourneyScripts />
    </>,
    { service, variant, isLite: true, pageType: 'article' },
  );
  mounted.push(view.unmount);
  const script = getScript();
  if (run) runScript(script);
  return { ...view, script };
};

const root = (kind: LiteOnwardJourneyKind) =>
  document.querySelector(`[data-testid="lite-onward-journey-${kind}"]`);

const respond = (index: number, body: unknown, status = 200) =>
  MockRequest.instances[index].respond(
    status,
    typeof body === 'string' ? body : JSON.stringify(body),
  );

const hasTemporal = () =>
  Boolean(globalThis.Temporal?.Instant && globalThis.Temporal?.Now);

const stubTemporal = () => {
  const yearOf = (milliseconds: number) =>
    new Date(milliseconds).getUTCFullYear();
  Object.defineProperty(globalThis, 'Temporal', {
    configurable: true,
    value: {
      Instant: {
        fromEpochMilliseconds: (milliseconds: number) => ({
          toZonedDateTimeISO: () => ({ year: yearOf(milliseconds) }),
        }),
      },
      Now: {
        instant: () => ({
          toZonedDateTimeISO: () => ({ year: yearOf(Date.now()) }),
        }),
      },
    },
  });
};

const originalXhr = window.XMLHttpRequest;
const originalObserver = window.IntersectionObserver;

describe('Lite onward journeys', () => {
  beforeEach(() => {
    MockRequest.instances = [];
    MockRequest.sendFailure = undefined;
    MockIntersectionObserver.instances = [];
    window.XMLHttpRequest = MockRequest as unknown as typeof XMLHttpRequest;
    delete (window as unknown as Record<string, unknown>)[flag];
    delete (window as unknown as Record<string, unknown>)
      .processClientDeviceAndSendStaticBeacon;
  });

  afterEach(() => {
    resetPage();
    window.XMLHttpRequest = originalXhr;
    window.IntersectionObserver = originalObserver;
    jest.restoreAllMocks();
    jest.useRealTimers();
    delete (globalThis as { Temporal?: unknown }).Temporal;
  });

  describe('server markup', () => {
    it.each([
      'topStoriesAndFeatures',
      'latestMedia',
      'mostRead',
      'recommendations',
    ] as const)('renders a hidden %s placeholder without images', kind => {
      setup({ journeys: [{ kind }], run: false });
      const placeholder = root(kind);
      expect(placeholder).toBeInTheDocument();
      expect(placeholder).toHaveAttribute('hidden');
      expect(placeholder).toHaveAttribute('dir', 'ltr');
      expect(placeholder?.querySelectorAll('img, picture, svg')).toHaveLength(
        0,
      );
    });

    it('includes every dynamic class name in the server HTML for CSS tree shaking', () => {
      setup({ journeys: [{ kind: 'mostRead' }], run: false });
      const { classes, url } = JSON.parse(
        root('mostRead')?.getAttribute('data-lite-oj-config') as string,
      );
      expect(Object.keys(classes)).toEqual(
        expect.arrayContaining(['item', 'link', 'rank', 'visuallyHidden']),
      );
      Object.values(classes).forEach(className =>
        expect(document.body.innerHTML).toContain(className),
      );
      expect(url).toContain('onwardJourney=mostRead');
      expect(url).toContain('service=news');
      expect(url).not.toContain('id=');
    });

    it('shares a BFF request between most read and recommendations', () => {
      setup({
        journeys: [{ kind: 'mostRead' }, { kind: 'recommendations' }],
        run: false,
      });
      const [mostRead, recommendations] = [
        root('mostRead'),
        root('recommendations'),
      ].map(
        element =>
          JSON.parse(element?.getAttribute('data-lite-oj-config') as string)
            .url,
      );
      expect(mostRead).toBe(recommendations);
    });

    it('renders the genuine recommendations skip link', () => {
      setup({ journeys: [{ kind: 'recommendations' }], run: false });
      const placeholder = root('recommendations') as HTMLElement;
      expect(
        placeholder.querySelector('a[href="#end-of-recommendations"]'),
      ).toHaveTextContent('Skip Most read and continue reading');
      expect(
        placeholder.querySelector('#end-of-recommendations'),
      ).toHaveTextContent('End of Most read');
      expect(
        placeholder.querySelector(
          '[aria-labelledby="recommendations-heading"]',
        ),
      ).toHaveAttribute('role', 'region');
    });

    it('includes the variant in the BFF request', () => {
      setup({
        journeys: [{ kind: 'topStoriesAndFeatures' }],
        service: 'serbian',
        variant: 'lat',
        run: false,
      });
      const { url } = JSON.parse(
        root('topStoriesAndFeatures')?.getAttribute(
          'data-lite-oj-config',
        ) as string,
      );
      expect(url).toContain('service=serbian');
      expect(url).toContain('variant=lat');
    });

    it('emits one script that runs on window load', () => {
      const { script } = setup({
        journeys: [{ kind: 'mostRead' }, { kind: 'recommendations' }],
        run: false,
      });
      expect(script).toContain("addEventListener('load'");
      expect(script).toContain("attachEvent('onload'");
    });
  });

  describe('script compatibility', () => {
    it('parses as ES5 and avoids modern browser APIs', () => {
      const { script } = setup({
        journeys: [{ kind: 'mostRead' }],
        run: false,
      });
      const messages = new Linter().verify(script, {
        parserOptions: { ecmaVersion: 5 },
      });
      expect(messages.filter(({ fatal }) => fatal)).toEqual([]);
      expect(
        new Linter().verify('const modern = () => 1;', {
          parserOptions: { ecmaVersion: 5 },
        }),
      ).toEqual([expect.objectContaining({ fatal: true })]);
      [
        /\bfetch\b/,
        /\bPromise\b/,
        /\bIntl\b/,
        /\bnew URL\b/,
        /\binnerHTML\b/,
        /\binsertAdjacentHTML\b/,
        /\.forEach\(/,
        /\.includes\(/,
        /=>/,
        /\b(let|const)\s/,
      ].forEach(banned => expect(script).not.toMatch(banned));
    });

    it('escapes closing tags and line separators in the script data', () => {
      const { script } = setup({
        journeys: [{ kind: 'mostRead' }],
        run: false,
      });
      expect(script).not.toContain('</');
      expect(script).not.toContain('\u2028');
      expect(script).not.toContain('\u2029');
    });

    it('works when Promise, fetch, Intl, URL and IntersectionObserver are absent', () => {
      const { script } = setup({
        journeys: [{ kind: 'mostRead' }],
        run: false,
      });
      const globals = [
        'Promise',
        'fetch',
        'Intl',
        'URL',
        'IntersectionObserver',
      ];
      const removed = globals.map(name => {
        const descriptor = Object.getOwnPropertyDescriptor(window, name);
        Object.defineProperty(window, name, {
          value: undefined,
          configurable: true,
        });
        return [name, descriptor] as const;
      });
      try {
        runScript(script);
        respond(0, {
          data: {
            items: [
              {
                id: 'c2',
                title: 'Story',
                href: '/news/articles/c2',
                timestamp: 1,
              },
            ],
          },
        });
        expect(root('mostRead')).not.toHaveAttribute('hidden');
      } finally {
        removed.forEach(([name, descriptor]) => {
          if (descriptor) Object.defineProperty(window, name, descriptor);
        });
      }
    });
  });

  describe('requests', () => {
    it('shares one XHR between placements with the same BFF URL', () => {
      setup({ journeys: [{ kind: 'mostRead' }, { kind: 'recommendations' }] });
      expect(MockRequest.instances).toHaveLength(1);
      expect(MockRequest.instances[0].open).toHaveBeenCalledWith(
        'GET',
        expect.stringContaining('onwardJourney=mostRead'),
        true,
      );
      expect(MockRequest.instances[0].timeout).toBe(15000);
      respond(0, {
        data: {
          items: [
            { id: 'c2', title: 'First', href: '/news/articles/c2' },
            { id: 'c3', title: 'Second', href: '/news/articles/c3' },
          ],
        },
      });
      expect(root('mostRead')?.querySelectorAll('li')).toHaveLength(2);
      expect(root('recommendations')?.querySelectorAll('li')).toHaveLength(2);
    });

    it('starts once even when the script is injected twice', () => {
      const { script } = setup({ journeys: [{ kind: 'mostRead' }] });
      runScript(script);
      expect(MockRequest.instances).toHaveLength(1);
    });

    it('waits for the load event when the document is still loading', () => {
      const { script } = setup({
        journeys: [{ kind: 'mostRead' }],
        run: false,
      });
      jest.spyOn(document, 'readyState', 'get').mockReturnValue('loading');
      runScript(script);
      expect(MockRequest.instances).toHaveLength(0);
      window.dispatchEvent(new Event('load'));
      expect(MockRequest.instances).toHaveLength(1);
    });

    it.each([
      ['an HTTP error', () => respond(0, { data: {} }, 500)],
      ['invalid JSON', () => respond(0, 'not json')],
      ['a payload without data', () => respond(0, {})],
      ['a network error', () => MockRequest.instances[0].onerror()],
      ['a timeout', () => MockRequest.instances[0].ontimeout()],
      ['an abort', () => MockRequest.instances[0].onabort()],
    ])('logs and leaves the journey absent after %s', (_, fail) => {
      const error = jest.spyOn(console, 'error').mockImplementation(() => {});
      setup({ journeys: [{ kind: 'mostRead' }] });
      fail();
      expect(error).toHaveBeenCalled();
      expect(root('mostRead')).toHaveAttribute('hidden');
    });

    it('reports malformed promo entries and still renders the valid ones', () => {
      const error = jest.spyOn(console, 'error').mockImplementation(() => {});
      setup({ journeys: [{ kind: 'topStoriesAndFeatures' }] });
      respond(0, {
        data: {
          topStories: [
            null,
            'text',
            { type: 'link', name: '   ', uri: '/news/articles/c2' },
            { type: 'link', name: 'Unsafe', uri: 'javascript:alert(1)' },
            { type: 'link', name: 'Valid', uri: '/news/articles/c3' },
          ],
          features: [],
        },
      });
      expect(
        root('topStoriesAndFeatures')?.querySelectorAll('li'),
      ).toHaveLength(1);
      expect(error.mock.calls.map(([message]) => message)).toEqual([
        expect.stringContaining('malformed item at position 0'),
        expect.stringContaining('malformed item at position 1'),
        expect.stringContaining('malformed item at position 2'),
        expect.stringContaining('malformed item at position 3'),
      ]);
      expect(error.mock.calls[0][1]).toBeInstanceOf(Error);
    });

    it.each([
      [
        'mostRead',
        'data',
        {
          items: [
            null,
            { title: 'No link' },
            { title: 'Valid', href: '/news/articles/c3' },
          ],
        },
      ],
      [
        'latestMedia',
        'data',
        [
          null,
          { title: 'x', link: 'javascript:1', type: 'video' },
          { title: 'Valid', link: '/news/articles/c3', type: 'video' },
        ],
      ],
    ] as const)('reports malformed %s entries', (kind, _, data) => {
      const error = jest.spyOn(console, 'error').mockImplementation(() => {});
      setup({ journeys: [{ kind }] });
      respond(0, { data });
      expect(root(kind)?.querySelectorAll('li')).toHaveLength(1);
      expect(error).toHaveBeenCalledTimes(2);
    });

    it('logs when the request cannot be sent or created', () => {
      const error = jest.spyOn(console, 'error').mockImplementation(() => {});
      MockRequest.sendFailure = new Error('blocked');
      setup({ journeys: [{ kind: 'mostRead' }] });
      expect(error).toHaveBeenCalled();

      error.mockClear();
      delete (window as unknown as Record<string, unknown>)[flag];
      window.XMLHttpRequest = jest.fn(() => {
        throw new Error('unavailable');
      }) as unknown as typeof XMLHttpRequest;
      runScript(getScript());
      expect(error).toHaveBeenCalled();
      expect(root('mostRead')).toHaveAttribute('hidden');
    });

    it.each([
      ['an empty items list', { data: { items: [] } }],
      ['no items', { data: {} }],
    ])('keeps the journey absent for %s', (_, body) => {
      setup({ journeys: [{ kind: 'mostRead' }] });
      respond(0, body);
      expect(root('mostRead')).toHaveAttribute('hidden');
    });

    it('keeps the journey absent and reports when it only has unsafe links', () => {
      const error = jest.spyOn(console, 'error').mockImplementation(() => {});
      setup({ journeys: [{ kind: 'mostRead' }] });
      respond(0, {
        data: { items: [{ title: 'x', href: 'javascript:alert(1)' }] },
      });
      expect(root('mostRead')).toHaveAttribute('hidden');
      expect(error).toHaveBeenCalledTimes(1);
    });
  });

  describe('rendering', () => {
    it('renders top stories and features with Lite links and no images', () => {
      setup({ journeys: [{ kind: 'topStoriesAndFeatures' }] });
      respond(0, {
        data: {
          topStories: [
            {
              type: 'cps',
              headlines: { headline: 'Top story' },
              locators: { assetUri: '/news/articles/c2' },
              timestamp: 0,
              cpsType: 'MAP',
              media: { format: 'video', duration: 'PT1M5S' },
            },
            {
              type: 'link',
              name: 'Absolute',
              uri: 'https://www.bbc.com/news/articles/c3?a=1#b',
              timestamp: 0,
            },
            {
              type: 'link',
              name: 'External',
              uri: 'https://example.com/news/articles/c4',
              timestamp: 0,
            },
            {
              type: 'link',
              name: 'Already Lite',
              uri: '/news/articles/c5.lite',
              timestamp: 0,
            },
          ],
          features: [
            {
              type: 'optimo',
              headlines: { overtyped: 'Feature' },
              locators: { assetUri: '/news/articles/c6' },
              timestamp: 0,
            },
          ],
        },
      });
      const hrefs = Array.from(
        (root('topStoriesAndFeatures') as HTMLElement).querySelectorAll('a'),
      ).map(link => link.getAttribute('href'));
      expect(hrefs).toEqual([
        '/news/articles/c2.lite',
        'https://www.bbc.com/news/articles/c3.lite?a=1#b',
        'https://example.com/news/articles/c4',
        '/news/articles/c5.lite',
        '/news/articles/c6.lite',
      ]);
      expect(root('topStoriesAndFeatures')).not.toHaveAttribute('hidden');
      expect(
        root('topStoriesAndFeatures')?.querySelectorAll('img, picture, svg'),
      ).toHaveLength(0);
      expect(
        root('topStoriesAndFeatures')?.querySelector('h2#top-stories-heading'),
      ).toHaveTextContent('Top Stories');
    });

    it('keeps the features section hidden when only top stories exist', () => {
      setup({ journeys: [{ kind: 'topStoriesAndFeatures' }] });
      respond(0, {
        data: {
          topStories: [
            {
              type: 'link',
              name: 'Only',
              uri: '/news/articles/c2',
              timestamp: 0,
            },
          ],
        },
      });
      const sections = (
        root('topStoriesAndFeatures') as HTMLElement
      ).querySelectorAll('section');
      expect(sections[0]).not.toHaveAttribute('hidden');
      expect(sections[1]).toHaveAttribute('hidden');
    });

    it('renders media labels, live labels and durations accessibly', () => {
      setup({ journeys: [{ kind: 'topStoriesAndFeatures' }] });
      respond(0, {
        data: {
          topStories: [
            {
              type: 'cps',
              headlines: { headline: 'Video story' },
              locators: { assetUri: '/news/articles/c2' },
              media: { format: 'video', duration: 'PT1H2M3S' },
              timestamp: 0,
            },
            {
              type: 'cps',
              cpsType: 'LIV',
              headlines: { headline: 'Live story' },
              locators: { assetUri: '/news/live/c3' },
              timestamp: 0,
            },
            {
              type: 'cps',
              cpsType: 'PGL',
              headlines: { headline: 'Gallery' },
              locators: { assetUri: '/news/articles/c4' },
              timestamp: 0,
            },
          ],
        },
      });
      const items = (
        root('topStoriesAndFeatures') as HTMLElement
      ).querySelectorAll('li');
      expect(items[0].querySelector('a')).toHaveTextContent(
        'Video, Video story, Duration 1,02,03',
      );
      expect(items[0].querySelector('[aria-hidden="true"]')).toHaveTextContent(
        'Video 1:02:03',
      );
      expect(items[1].querySelector('a')).toHaveTextContent(
        'LIVE Live, Live story',
      );
      expect(items[1].querySelector('a [aria-hidden="true"]')).toBeTruthy();
      expect(items[2].querySelector('a')).toHaveTextContent(
        'Image gallery, Gallery',
      );
    });

    it('inserts API strings as text, never HTML', () => {
      setup({ journeys: [{ kind: 'topStoriesAndFeatures' }] });
      respond(0, {
        data: {
          topStories: [
            {
              type: 'link',
              name: '<img src=x onerror=alert(1)><b>bold</b>',
              uri: '/news/articles/c2',
              timestamp: 0,
            },
          ],
        },
      });
      const link = root('topStoriesAndFeatures')?.querySelector(
        'a',
      ) as HTMLElement;
      expect(link.querySelector('img, b')).toBeNull();
      expect(link).toHaveTextContent('<img src=x onerror=alert(1)><b>bold</b>');
    });

    it.each([
      'javascript:alert(1)',
      'JaVaScRiPt:alert(1)',
      ' javascript:alert(1)',
      'data:text/html,<script>alert(1)</script>',
      'vbscript:msgbox(1)',
      '//',
      'https://',
      'news/articles/c2',
      '/news/articles/c2\\evil',
      '/news/\narticles',
      'https://@/news/articles/c2',
    ])('drops and reports the unsafe link %j', href => {
      const error = jest.spyOn(console, 'error').mockImplementation(() => {});
      setup({ journeys: [{ kind: 'topStoriesAndFeatures' }] });
      respond(0, {
        data: {
          topStories: [
            { type: 'link', name: 'Unsafe', uri: href, timestamp: 0 },
            {
              type: 'link',
              name: 'Safe',
              uri: '/news/articles/c3',
              timestamp: 0,
            },
          ],
        },
      });
      const links = root('topStoriesAndFeatures')?.querySelectorAll('a');
      expect(links).toHaveLength(1);
      expect(links?.[0]).toHaveTextContent('Safe');
      expect(error).toHaveBeenCalledTimes(1);
    });

    it('rewrites like the Next.js anchor transform and leaves untrusted hosts, non services, languages hubs and dot segments alone', () => {
      setup({ journeys: [{ kind: 'topStoriesAndFeatures' }] });
      respond(0, {
        data: {
          topStories: [
            '/ws/languages',
            '/notaservice/articles/c2',
            '/news/../ws/x',
            'https://www.bbc.co.uk.evil.com/news/articles/c2',
            '//www.bbc.com/news/articles/c2',
            'http://user@www.bbc.com:8080/news/articles/c2',
          ].map(uri => ({ type: 'link', name: uri, uri, timestamp: 0 })),
        },
      });
      const hrefs = Array.from(
        (root('topStoriesAndFeatures') as HTMLElement).querySelectorAll('a'),
      ).map(link => link.getAttribute('href'));
      expect(hrefs).toEqual([
        '/ws/languages',
        '/notaservice/articles/c2',
        '/news/../ws/x',
        'https://www.bbc.co.uk.evil.com/news/articles/c2',
        '/news/articles/c2.lite',
        'http://user@www.bbc.com:8080/news/articles/c2.lite',
      ]);
    });

    it('limits most read to the service item count with numerals and live labels', () => {
      setup({ journeys: [{ kind: 'mostRead' }], service: 'persian' });
      respond(0, {
        data: {
          items: Array.from({ length: 12 }, (_, index) => ({
            id: `c${index}`,
            title: `Story ${index}`,
            href: `/persian/articles/c${index}`,
            isLive: index === 0,
          })),
        },
      });
      const items = (root('mostRead') as HTMLElement).querySelectorAll('li');
      expect(items).toHaveLength(10);
      expect(items[0]).toHaveTextContent(/^۱/);
      expect(items[9]).toHaveTextContent(/^۱۰/);
      expect(items[0].querySelector('a')).toHaveAttribute(
        'href',
        '/persian/articles/c0.lite',
      );
      expect(root('mostRead')).toHaveAttribute('dir', 'rtl');
    });

    it('limits recommendations to four and excludes the current article', () => {
      setup({ journeys: [{ kind: 'recommendations' }] });
      respond(0, {
        data: {
          items: [
            'https://www.bbc.com/news/articles/c1111111111o.lite?x=1',
            ...Array.from(
              { length: 6 },
              (_, index) => `/news/articles/c${index}`,
            ),
          ].map((href, index) => ({
            id: index === 0 ? `urn:bbc:optimo:${CURRENT_ARTICLE}` : `c${index}`,
            title: `Story ${index}`,
            href,
          })),
        },
      });
      const links = Array.from(
        (root('recommendations') as HTMLElement).querySelectorAll('li a'),
      );
      expect(links.map(link => link.textContent)).toEqual([
        'Story 1',
        'Story 2',
        'Story 3',
        'Story 4',
      ]);
      expect(
        root('recommendations')?.querySelector(
          'a[href="#end-of-recommendations"]',
        ),
      ).toBeInTheDocument();
    });

    it('excludes the current article from the latest media list', () => {
      setup({ journeys: [{ kind: 'latestMedia' }] });
      respond(0, {
        data: {
          0: {
            title: 'Current',
            link: '/news/articles/c1111111111o',
            type: 'video',
            id: CURRENT_ARTICLE,
            firstPublished: 0,
          },
          1: {
            title: 'Other video',
            link: '/news/articles/c2',
            type: 'video',
            id: 'c2',
            firstPublished: 0,
            duration: 65,
          },
          2: {
            title: 'Audio',
            link: '/news/articles/c3',
            type: 'audio',
            id: 'c3',
            firstPublished: 0,
          },
        },
      });
      const items = (root('latestMedia') as HTMLElement).querySelectorAll('li');
      expect(items).toHaveLength(2);
      expect(items[0].querySelector('a')).toHaveTextContent(
        'Video, Other video, Duration 1,05',
      );
      expect(items[1].querySelector('a')).toHaveTextContent('Listen, Audio');
      expect(root('latestMedia')?.querySelector('h2')).toHaveTextContent(
        'Latest',
      );
    });

    it('shows most read last updated dates only for stale items', () => {
      setup({ journeys: [{ kind: 'mostRead' }], service: 'pidgin' });
      respond(0, {
        data: {
          items: [
            {
              id: 'c1',
              title: 'Fresh',
              href: '/pidgin/articles/c1',
              timestamp: Date.now() - 1000,
            },
            {
              id: 'c2',
              title: 'Stale',
              href: '/pidgin/articles/c2',
              timestamp: Date.UTC(2020, 7, 18, 12),
            },
          ],
        },
      });
      const times = (root('mostRead') as HTMLElement).querySelectorAll('time');
      expect(times).toHaveLength(1);
      expect(times[0]).toHaveAttribute('datetime', '2020-08-18');
      expect(times[0].textContent).toContain('2020');
    });
  });

  describe('localised dates', () => {
    it('matches the server timestamp formatting for every service', () => {
      const now = Date.now();
      const relativeDates = [1, 2, 5, 11, 21, 59, 60, 180, 599].map(
        minutes => now - minutes * 60000 - 10000,
      );
      const old = Date.UTC(2020, 7, 18, 12);
      const currentYearDate = now - 11 * 60 * 60 * 1000;
      (Object.keys(services) as Services[]).forEach(service => {
        let context: ServiceConfig | undefined;
        const CaptureContext = () => {
          context = use(ServiceContext);
          return null;
        };
        render(<CaptureContext />, { service, isLite: true }).unmount();
        if (!context) throw new Error(`Missing context for ${service}`);
        const locale = context.serviceDatetimeLocale || context.datetimeLocale;
        const timezone = context.timezone || 'Europe/London';
        const { altCalendar } = context;
        resetPage();
        setup({ journeys: [{ kind: 'topStoriesAndFeatures' }], service });
        respond(0, {
          data: {
            topStories: [...relativeDates, old, currentYearDate].map(
              timestamp => ({
                type: 'link',
                name: 'Headline',
                uri: `/${service}/articles/c2`,
                timestamp,
              }),
            ),
          },
        });
        const texts = Array.from(
          (root('topStoriesAndFeatures') as HTMLElement).querySelectorAll(
            'time',
          ),
        ).map(time => time.textContent);

        const expectedRelative = relativeDates.map(timestamp =>
          moment(timestamp).locale(locale).fromNow(),
        );
        const mainDate = moment(old).locale(locale).tz(timezone).format('LL');
        const altDate = altCalendar?.formatDate(moment(old).locale(locale));
        const currentMoment = moment(currentYearDate)
          .locale(locale)
          .tz(timezone);
        const isCurrentYear =
          hasTemporal() &&
          !altCalendar &&
          currentMoment.year() === moment(now).tz(timezone).year();
        const currentMain = currentMoment.format(
          isCurrentYear
            ? context.datetimeMonthDayFormat || getDayAndMonthFormat(locale)
            : 'LL',
        );
        const currentAlt = altCalendar?.formatDate(
          moment(currentYearDate).locale(locale),
        );
        expect([service, texts.slice(0, relativeDates.length)]).toEqual([
          service,
          expectedRelative,
        ]);
        expect([service, texts[relativeDates.length]]).toEqual([
          service,
          altDate ? `${altDate} - ${mainDate}` : mainDate,
        ]);
        expect([service, texts[relativeDates.length + 1]]).toEqual([
          service,
          currentAlt ? `${currentAlt} - ${currentMain}` : currentMain,
        ]);
      });
    });

    it('converts Gregorian dates to Jalali like jalaali-js for persian and pashto', () => {
      const expectations = [
        Date.UTC(1995, 2, 21, 12),
        Date.UTC(2020, 2, 20, 12),
        Date.UTC(2021, 2, 21, 12),
        Date.UTC(2023, 11, 31, 12),
        Date.UTC(2005, 5, 6, 12),
      ];
      (['persian', 'pashto'] as const).forEach(service => {
        resetPage();
        setup({ journeys: [{ kind: 'topStoriesAndFeatures' }], service });
        respond(0, {
          data: {
            topStories: expectations.map(timestamp => ({
              type: 'link',
              name: 'Headline',
              uri: `/${service}/articles/c2`,
              timestamp,
            })),
          },
        });
        const texts = Array.from(
          (root('topStoriesAndFeatures') as HTMLElement).querySelectorAll(
            'time',
          ),
        ).map(time => time.textContent);
        expect(texts).toHaveLength(expectations.length);
        expectations.forEach((timestamp, index) => {
          const date = new Date(timestamp);
          const { jy, jd } = jalaali.toJalaali(
            date.getUTCFullYear(),
            date.getUTCMonth() + 1,
            date.getUTCDate(),
          );
          const toEasternDigits = (value: number) =>
            String(value).replace(/\d/g, digit => '۰۱۲۳۴۵۶۷۸۹'[Number(digit)]);
          expect(texts[index]).toMatch(
            new RegExp(`^${toEasternDigits(jd)} .+ ${toEasternDigits(jy)} - `),
          );
        });
      });
    });

    describe('regression: SSR date parity', () => {
      const renderDates = ({
        service = 'news',
        timestamps,
      }: {
        service?: Services;
        timestamps: number[];
      }) => {
        setup({ journeys: [{ kind: 'topStoriesAndFeatures' }], service });
        respond(0, {
          data: {
            topStories: timestamps.map(timestamp => ({
              type: 'link',
              name: 'Headline',
              uri: `/${service}/articles/c2`,
              timestamp,
            })),
          },
        });
        return Array.from(
          (root('topStoriesAndFeatures') as HTMLElement).querySelectorAll(
            'time',
          ),
        ).map(time => time.textContent);
      };

      it.each(['news', 'arabic', 'afrique', 'persian', 'russian'] as const)(
        'renders future relative timestamps like moment for %s',
        service => {
          const minute = 60000;
          const day = 24 * 60 * minute;
          const now = Date.now();
          const offsets = [
            minute,
            2 * minute,
            59 * minute,
            2 * 60 * minute,
            23 * 60 * minute,
            2 * day,
            29 * day,
            45 * day,
            200 * day,
            400 * day,
            1100 * day,
          ].map(offset => now + offset + 10000);
          let locale = '';
          const CaptureLocale = () => {
            const context = use(ServiceContext);
            locale = context.serviceDatetimeLocale || context.datetimeLocale;
            return null;
          };
          render(<CaptureLocale />, { service, isLite: true }).unmount();

          expect(renderDates({ service, timestamps: offsets })).toEqual(
            offsets.map(timestamp =>
              moment(timestamp).locale(locale).fromNow(),
            ),
          );
        },
      );

      it('keeps the current year only when the server has Temporal', () => {
        jest.useFakeTimers({ now: Date.UTC(2026, 5, 15, 12) });
        const timestamps = [Date.UTC(2026, 2, 3, 12), Date.UTC(2025, 2, 3, 12)];
        const format = (timestamp: number, formatString: string) =>
          moment(timestamp).locale('en-gb').tz('GMT').format(formatString);
        const shortFormat = getDayAndMonthFormat('en-gb');

        expect(renderDates({ timestamps })).toEqual([
          format(timestamps[0], 'LL'),
          format(timestamps[1], 'LL'),
        ]);

        resetPage();
        stubTemporal();
        expect(renderDates({ timestamps })).toEqual([
          format(timestamps[0], shortFormat),
          format(timestamps[1], 'LL'),
        ]);
      });

      it('never omits the year beside an alternative calendar', () => {
        jest.useFakeTimers({ now: Date.UTC(2026, 5, 15, 12) });
        stubTemporal();
        const [text] = renderDates({
          service: 'persian',
          timestamps: [Date.UTC(2026, 2, 3, 12)],
        });
        expect(text).toMatch(/2026|۲۰۲۶/);
      });

      const mockServerTimezone = (timeZone: string) => {
        const OriginalDateTimeFormat = Intl.DateTimeFormat;
        jest
          .spyOn(Intl, 'DateTimeFormat')
          .mockImplementation(((...args: unknown[]) =>
            args.length === 0
              ? { resolvedOptions: () => ({ timeZone }) }
              : new (OriginalDateTimeFormat as unknown as new (
                  ...params: unknown[]
                ) => unknown)(
                  ...args,
                )) as unknown as typeof Intl.DateTimeFormat);
      };

      it('uses the server timezone for the alternative calendar and the service timezone for the main date', () => {
        mockServerTimezone('Pacific/Auckland');
        const timestamp = Date.UTC(2020, 2, 19, 20);
        let altCalendar: ServiceConfig['altCalendar'];
        let locale = '';
        const CaptureConfig = () => {
          const context = use(ServiceContext);
          altCalendar = context.altCalendar;
          locale = context.serviceDatetimeLocale || context.datetimeLocale;
          return null;
        };
        render(<CaptureConfig />, {
          service: 'persian',
          isLite: true,
        }).unmount();
        const serverDate = altCalendar?.formatDate(
          moment(timestamp).tz('Pacific/Auckland').locale(locale),
        );
        const serviceTimezoneDate = altCalendar?.formatDate(
          moment(timestamp).tz('GMT').locale(locale),
        );
        expect(serverDate).not.toEqual(serviceTimezoneDate);

        resetPage();
        const [text] = renderDates({
          service: 'persian',
          timestamps: [timestamp],
        });
        expect(text).toBe(
          `${serverDate} - ${moment(timestamp)
            .locale(locale)
            .tz('GMT')
            .format('LL')}`,
        );
      });

      it('omits alternative calendar timestamps when the server timezone data is unavailable', () => {
        mockServerTimezone('Pacific/Chatham');
        const zone = moment.tz.zone.bind(moment.tz);
        jest
          .spyOn(moment.tz, 'zone')
          .mockImplementation(name =>
            name === 'Pacific/Chatham' ? null : zone(name),
          );
        expect(
          renderDates({
            service: 'persian',
            timestamps: [Date.UTC(2020, 2, 19, 20)],
          }),
        ).toEqual([]);
      });
    });

    it('omits a timestamp rather than output a wrong date when it is invalid', () => {
      setup({ journeys: [{ kind: 'topStoriesAndFeatures' }] });
      respond(0, {
        data: {
          topStories: [
            {
              type: 'link',
              name: 'No date',
              uri: '/news/articles/c2',
              timestamp: 'nope',
            },
            { type: 'link', name: 'Missing', uri: '/news/articles/c3' },
          ],
        },
      });
      expect(
        root('topStoriesAndFeatures')?.querySelectorAll('time'),
      ).toHaveLength(0);
      expect(
        root('topStoriesAndFeatures')?.querySelectorAll('li'),
      ).toHaveLength(2);
    });

    it('localises numerals, commas and RTL direction for Arabic', () => {
      setup({
        journeys: [{ kind: 'topStoriesAndFeatures' }],
        service: 'arabic',
      });
      respond(0, {
        data: {
          topStories: [
            {
              type: 'cps',
              headlines: { headline: 'عنوان' },
              locators: { assetUri: '/arabic/articles/c2' },
              media: { format: 'video', duration: 'PT1H2M3S' },
              timestamp: Date.UTC(2020, 7, 18, 12),
            },
          ],
        },
      });
      const placeholder = root('topStoriesAndFeatures') as HTMLElement;
      expect(placeholder).toHaveAttribute('dir', 'rtl');
      expect(placeholder).toHaveAttribute('lang', 'ar');
      expect(placeholder.querySelector('a')?.textContent).toMatch(/،/);
      expect(placeholder.querySelector('time')?.textContent).toMatch(
        /٢٠٢٠|2020/,
      );
    });
  });

  describe('tracking', () => {
    const items = (total: number) =>
      Array.from({ length: total }, (_, index) => ({
        id: `c${index + 2}`,
        title: `Story "${index}" & <more>`,
        href: `/news/articles/c${index + 2}`,
      }));

    it('adds unique click tracking with the real text, position and count', () => {
      setup({ journeys: [{ kind: 'mostRead' }] });
      respond(0, { data: { items: items(3) } });
      const urls = Array.from(
        (root('mostRead') as HTMLElement).querySelectorAll('a'),
      ).map(link => link.getAttribute('data-static-reverb-click') as string);
      expect(new Set(urls).size).toBe(3);
      urls.forEach((url, index) => {
        expect(url).not.toMatch(/LITEOJ|987654321|987654322/);
        expect(decodeURIComponent(url)).toContain(`"position":${index + 1}`);
        expect(decodeURIComponent(url)).toContain(`"item_count":3`);
        expect(decodeURIComponent(url)).toContain(
          `Story \\"${index}\\" & <more>`,
        );
      });
    });

    it('uses most read and mid-article tracking names', () => {
      setup({ journeys: [{ kind: 'mostRead' }, { kind: 'recommendations' }] });
      respond(0, { data: { items: items(2) } });
      const read = (kind: LiteOnwardJourneyKind) =>
        decodeURIComponent(
          root(kind)
            ?.querySelector('a[data-static-reverb-click]')
            ?.getAttribute('data-static-reverb-click') as string,
        );
      expect(read('mostRead')).toContain('most-read');
      expect(read('recommendations')).toContain('midarticle-mostread');
    });

    it('observes each rendered item and sends the view beacon once', () => {
      jest.useFakeTimers();
      window.IntersectionObserver =
        MockIntersectionObserver as unknown as typeof IntersectionObserver;
      const beacon = jest.fn();
      (
        window as unknown as Record<string, unknown>
      ).processClientDeviceAndSendStaticBeacon = beacon;
      setup({ journeys: [{ kind: 'mostRead' }] });
      respond(0, { data: { items: items(2) } });

      const entries = Array.from(root('mostRead')!.querySelectorAll('li'));
      const viewUrl = entries[0].getAttribute(
        'data-static-reverb-view',
      ) as string;
      expect(viewUrl).toBeTruthy();
      expect(viewUrl).not.toMatch(/LITEOJ|987654321|987654322/);
      expect(MockIntersectionObserver.instances[0].targets).toEqual(entries);
      expect(
        root('mostRead')?.querySelector('[data-e2e="most-read"]'),
      ).toBeTruthy();

      MockIntersectionObserver.instances[0].intersect();
      MockIntersectionObserver.instances[0].intersect();
      jest.advanceTimersByTime(1000);
      expect(beacon).toHaveBeenCalledTimes(1);
      expect(beacon).toHaveBeenCalledWith({ reverbUrl: viewUrl });
      entries.forEach(entry =>
        expect(MockIntersectionObserver.instances[0].unobserved).toContain(
          entry,
        ),
      );
    });

    it('tracks each top stories and features block separately', () => {
      window.IntersectionObserver =
        MockIntersectionObserver as unknown as typeof IntersectionObserver;
      setup({ journeys: [{ kind: 'topStoriesAndFeatures' }] });
      respond(0, {
        data: {
          topStories: [
            { type: 'link', name: 'A', uri: '/news/articles/c2', timestamp: 0 },
          ],
          features: [
            { type: 'link', name: 'B', uri: '/news/articles/c3', timestamp: 0 },
          ],
        },
      });
      const lists = (
        root('topStoriesAndFeatures') as HTMLElement
      ).querySelectorAll('ul');
      const views = Array.from(lists).map(list =>
        decodeURIComponent(
          list
            .querySelector('li')
            ?.getAttribute('data-static-reverb-view') as string,
        ),
      );
      expect(views[0]).toContain('top-stories');
      expect(views[1]).toContain('features');
      expect(
        root('topStoriesAndFeatures')?.querySelector(
          '[data-testid="top-stories"]',
        ),
      ).toBeTruthy();
      expect(
        root('topStoriesAndFeatures')?.querySelector(
          '[data-testid="features"]',
        ),
      ).toBeTruthy();
      expect(MockIntersectionObserver.instances[0].targets).toHaveLength(2);
      expect(
        lists[0].querySelector('a')?.getAttribute('data-static-reverb-click'),
      ).toBeTruthy();
    });

    it('still renders and tracks clicks when IntersectionObserver is unavailable', () => {
      Object.defineProperty(window, 'IntersectionObserver', {
        value: undefined,
        configurable: true,
      });
      setup({ journeys: [{ kind: 'latestMedia' }] });
      respond(0, {
        data: [
          {
            title: 'Video',
            link: '/news/articles/c2',
            type: 'video',
            id: 'c2',
            firstPublished: 0,
          },
        ],
      });
      const link = root('latestMedia')?.querySelector('a') as HTMLElement;
      expect(link).toHaveAttribute('data-static-reverb-click');
      expect(
        decodeURIComponent(
          link.getAttribute('data-static-reverb-click') as string,
        ),
      ).toContain('latest');
    });
  });
});
