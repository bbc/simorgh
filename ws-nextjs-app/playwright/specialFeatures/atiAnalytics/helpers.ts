import type { Page, Request } from '@playwright/test';

export type AppEnv = 'local' | 'test' | 'live';

const atiUrlByEnv: Record<AppEnv, string> = {
  local: 'https://logws1363.ati-host.net',
  test: 'https://logws1363.ati-host.net',
  live: 'https://a1.api.bbc.co.uk',
};

const reverbAtiUrlByEnv: Record<AppEnv, string> = {
  local: 'https://logw363.ati-host.net',
  test: 'https://logw363.ati-host.net',
  live: 'https://a1.api.bbc.co.uk',
};

const resonanceBagUrlByEnv: Record<AppEnv, string> = {
  local: 'https://bag.test.api.bbc.co.uk',
  test: 'https://bag.test.api.bbc.co.uk',
  live: 'https://bag.api.bbc.co.uk',
};

export const getATIUrls = (env: AppEnv) => ({
  atiUrl: atiUrlByEnv[env],
  reverbAtiUrl: reverbAtiUrlByEnv[env],
});

export const getResonanceBagUrl = (env: AppEnv) => resonanceBagUrlByEnv[env];

export type ResonanceEventAction = 'view' | 'select';

/* eslint-disable camelcase */
export type ResonanceEvent = Record<string, unknown> & {
  event?: {
    action?: ResonanceEventAction;
    grouping?: string;
    subcategory?: string;
  };
  event_name?: string;
  page_name?: string;
};

export type ResonancePayload = {
  bag_metadata?: {
    event_category?: string;
  };
  events?: ResonanceEvent[];
};
/* eslint-enable camelcase */

export type CapturedResonanceRequest = { url: string; payload: string };

type WindowWithResonanceCapture = Window & {
  reportResonanceRequest: (url: string, payload: string) => void;
};

export const captureResonanceRequests = async (page: Page) => {
  const capturedRequests: CapturedResonanceRequest[] = [];

  await page.exposeFunction(
    'reportResonanceRequest',
    (url: string, payload: string) => {
      capturedRequests.push({ url, payload });
    },
  );

  await page.addInitScript(() => {
    const report = (url: string, payload: string) =>
      (window as unknown as WindowWithResonanceCapture).reportResonanceRequest(
        url,
        payload,
      );

    // Blob.text() is async and gets lost if the page unloads on click, so keep string parts to read synchronously
    const textByBlob = new WeakMap<Blob, string>();
    const OriginalBlob = window.Blob;
    window.Blob = class extends OriginalBlob {
      constructor(parts?: BlobPart[], options?: BlobPropertyBag) {
        super(parts, options);
        if (parts?.every(part => typeof part === 'string')) {
          textByBlob.set(this, parts.join(''));
        }
      }
    };

    const capture = (url: string, data: unknown) => {
      if (!(data instanceof OriginalBlob)) return;

      const text = textByBlob.get(data);
      if (text !== undefined) {
        report(url, text);
      } else {
        data.text().then(payload => report(url, payload));
      }
    };

    const originalFetch = window.fetch;
    window.fetch = (input, init) => {
      capture(
        String(input instanceof globalThis.Request ? input.url : input),
        init?.body,
      );
      return originalFetch(input, init);
    };

    const originalSendBeacon = navigator.sendBeacon.bind(navigator);
    navigator.sendBeacon = (url, data) => {
      capture(String(url), data);
      return originalSendBeacon(url, data);
    };
  });

  return capturedRequests;
};

const parseResonancePayload = (rawPayload: string): ResonancePayload | null => {
  try {
    const parsedPayload = JSON.parse(rawPayload);

    return parsedPayload && typeof parsedPayload === 'object'
      ? (parsedPayload as ResonancePayload)
      : null;
  } catch {
    return null;
  }
};

const isResonanceEventUrl = (url: string, resonanceBagUrl: string): boolean => {
  const requestUrl = new URL(url);
  return (
    requestUrl.origin === new URL(resonanceBagUrl).origin &&
    /^\/v\d+\/event$/.test(requestUrl.pathname)
  );
};

export const trackResonanceEventRequests = (
  page: Page,
  resonanceBagUrl: string,
) => {
  const resonanceEventRequests: Request[] = [];

  page.on('request', request => {
    if (
      request.method() === 'POST' &&
      isResonanceEventUrl(request.url(), resonanceBagUrl)
    ) {
      resonanceEventRequests.push(request);
    }
  });

  return resonanceEventRequests;
};

export const getCapturedResonancePayloads = (
  capturedRequests: CapturedResonanceRequest[],
  resonanceBagUrl: string,
): ResonancePayload[] =>
  capturedRequests
    .filter(({ url }) => isResonanceEventUrl(url, resonanceBagUrl))
    .map(({ payload }) => parseResonancePayload(payload))
    .filter((payload): payload is ResonancePayload => payload !== null);

export const isResonanceViewabilityPayload =
  (component: string, action: ResonanceEventAction) =>
  (payload: ResonancePayload): boolean =>
    payload.bag_metadata?.event_category === 'viewability' &&
    Boolean(
      payload.events?.some(
        event =>
          event.event?.action === action &&
          event.event?.subcategory === component,
      ),
    );

export const getATIParamsFromURL = (url: string): Record<string, string> => {
  const parsedUrl = new URL(url);
  return Object.fromEntries(parsedUrl.searchParams);
};

export const getAppName = (service: string): string => {
  const customServiceAppName: Record<string, string> = {
    ws: '[news]',
    romania: '[news-romanian]',
  };

  if (customServiceAppName[service]) {
    return customServiceAppName[service];
  }

  return ['archive', 'news', 'newsround', 'scotland', 'sport'].includes(service)
    ? `[${service}]`
    : `[news-${service}]`;
};

export const getResonanceAppName = (service: string): string => {
  const customServiceAppName: Record<string, string> = {
    ws: 'news',
    romania: 'news-romanian',
  };

  if (customServiceAppName[service]) {
    return customServiceAppName[service];
  }

  return `news-${service}`;
};

export const COMPONENTS = {
  SCROLLABLE_NAVIGATION: 'scrollable-navigation',
  DROPDOWN_NAVIGATION: 'dropdown-navigation',
  MOST_READ: 'most-read',
  PODCAST_PROMO: 'promo-podcast',
  PODCAST_LINKS: 'third-party',
  RECENT_AUDIO_EPISODES: 'episodes-audio',
  RADIO_SCHEDULE: 'radio-schedule',
  LITE_SITE_SUMMARY: 'lite-site-summary',
  LITE_SITE_SWITCH_TO_CANONICAL: 'switch-to-canonical',
  MESSAGE_BANNER: 'message-banner',
  BILLBOARD: 'billboard',
  PORTRAIT_VIDEO_CAROUSEL: 'portrait-video-carousel',
  PORTRAIT_VIDEO_MODAL: 'portrait-video-modal',
  ARTICLE_LITE_SITE_LINK: 'article-lite-site-link',
  FEATURES: 'features',
  LATEST_MEDIA: 'latest',
  ARTICLE_LINKS_BLOCK: 'edoj',
  SOCIAL_EMBED: 'social-consent-banner',
  TOP_STORIES: 'top-stories',
  TOP_BAR_OJ: 'top-bar-oj',
  CONTINUE_READING_BUTTON: 'continue-reading-button',
  RELATED_CONTENT: 'related-content',
  RELATED_TOPICS: 'topics',
};

export const isPageViewRequest =
  (reverbAtiUrl: string) =>
  (request: Request): boolean => {
    if (!request.url().includes(new URL(reverbAtiUrl).hostname)) return false;
    const params = new URLSearchParams(new URL(request.url()).search);
    return params.get('x8') === 'simorgh';
  };

const requestMatchesAnyHost = (request: Request, hosts: string[]): boolean => {
  const requestUrl = request.url();
  return hosts.some(host => requestUrl.includes(new URL(host).hostname));
};

export const isViewabilityViewRequest =
  (hosts: string[], component: string) =>
  (request: Request): boolean => {
    if (!requestMatchesAnyHost(request, hosts)) return false;
    const params = new URLSearchParams(new URL(request.url()).search);
    const events = params.get('events');
    if (!events) return false;
    return (
      events.includes('"event":{"category":"viewability","action":"view"}') &&
      events.includes(`"name":"${component}`)
    );
  };

export const isViewabilityClickRequest =
  (hosts: string[], component: string) =>
  (request: Request): boolean => {
    if (!requestMatchesAnyHost(request, hosts)) return false;
    const params = new URLSearchParams(new URL(request.url()).search);
    const events = params.get('events');
    if (!events) return false;
    return (
      events.includes('"event":{"category":"viewability","action":"select"}') &&
      events.includes(`"name":"${component}`)
    );
  };
