import type { ResonanceBeaconConfig } from '../../types';

type LiteResonancePageType = string;
type LiteEventObject = {
  action?: string;
  category?: string;
  grouping?: string;
  pixelThreshold?: number;
  subcategory?: string;
  [key: string]: unknown;
};
type LiteEventModel = {
  event?: LiteEventObject;
  experience?: Record<string, unknown>;
  group?: Record<string, unknown>;
  item?: Record<string, unknown>;
  [key: string]: unknown;
};
type ConnectionInformation = {
  effectiveType?: string;
  addEventListener?: (type: string, listener: () => void) => void;
};

const initialiseLiteResonance = (
  resonanceParams: ResonanceBeaconConfig,
  pageType: LiteResonancePageType,
) => {
  const {
    resonanceProperties,
    baseProperties,
    pageviewProperties = {},
  } = resonanceParams || {};

  if (
    !resonanceProperties ||
    !baseProperties?.app ||
    !baseProperties.destination ||
    !baseProperties.pageName ||
    !baseProperties.producer
  ) {
    return;
  }

  const bagEndpoint =
    resonanceProperties.mode === 'live'
      ? 'https://bag.api.bbc.co.uk/v2/event'
      : 'https://bag.test.api.bbc.co.uk/v2/event';
  const collectionLibraryName = '@bbc/resonance-lib';
  const collectionLibraryVersion = '2.10.0';
  const pageviewEventName = 'page.display';
  const deviceIdCookie = 'ckns_device_id';
  const echoDeviceIdCookie = 'ckns_echo_device_id';
  const pageCampaigns: Record<string, string> = {
    article: 'article',
    MAP: 'article-media-asset',
    mediaArticle: 'article-sfv',
    audio: 'player-episode',
    CSP: 'article-csp',
    downloads: 'downloads',
    home: 'index-home',
    live: 'live-page',
    liveRadio: 'player-live',
    liveTV: 'live-tv',
    mostRead: 'list-datadriven-read',
    myNews: 'my-news',
    offline: 'offline',
    PGL: 'article-photo-gallery',
    static: 'static-page',
    STY: 'article-sty',
    topic: 'topic-page',
    avEmbeds: 'av-embeds',
    ugcForm: '',
    cpsAsset: '',
    tv: 'player-episode',
  };
  const articlePageTypes = [
    'article',
    'mediaArticle',
    'MAP',
    'CSP',
    'PGL',
    'STY',
  ];
  const campaignID = pageCampaigns[pageType] || pageType;
  const sentViewElements = new WeakSet();
  const viewTimers = new WeakMap();
  const sentClickElements = new WeakSet();
  let hasTrackedNetworkType = false;
  let hasTrackedPwaInstall = false;
  let previousIsOnline = true;
  let lastBackOnlineEventTime = 0;

  const getCookie = (name: string): string | null => {
    const encodedName = encodeURIComponent(name);
    const cookie = document.cookie
      .split(';')
      .map(value => value.trim())
      .find(value => value.startsWith(`${encodedName}=`));

    return cookie
      ? decodeURIComponent(cookie.slice(encodedName.length + 1))
      : null;
  };

  const getDeviceId = (): string | null => {
    try {
      return getCookie(echoDeviceIdCookie) || getCookie(deviceIdCookie);
    } catch {
      return null;
    }
  };

  const generateUUID = (): string => {
    if (window.crypto?.randomUUID) return window.crypto.randomUUID();

    if (window.crypto?.getRandomValues) {
      const bytes = new Uint8Array(16);
      window.crypto.getRandomValues(bytes);
      // UUID v4 requires these two bit masks.
      // eslint-disable-next-line no-bitwise
      bytes[6] = (bytes[6] & 0x0f) | 0x40;
      // eslint-disable-next-line no-bitwise
      bytes[8] = (bytes[8] & 0x3f) | 0x80;
      const hex = Array.from(bytes, byte =>
        byte.toString(16).padStart(2, '0'),
      ).join('');
      return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(
        12,
        16,
      )}-${hex.slice(16, 20)}-${hex.slice(20)}`;
    }

    return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  };

  const ensureDeviceId = (): string | null => {
    const existingDeviceId = getDeviceId();
    if (existingDeviceId) return existingDeviceId;

    const { hostname } = window.location;
    const isBbcDomain =
      hostname === 'bbc.com' ||
      hostname.endsWith('.bbc.com') ||
      hostname === 'bbc.co.uk' ||
      hostname.endsWith('.bbc.co.uk');

    if (!isBbcDomain) return null;

    const deviceId = generateUUID();
    const cookieDomain =
      hostname === 'bbc.co.uk' || hostname.endsWith('.bbc.co.uk')
        ? '.bbc.co.uk'
        : '.bbc.com';
    document.cookie = `${deviceIdCookie}=${encodeURIComponent(
      deviceId,
    )}; Domain=${cookieDomain}; Path=/; Max-Age=31536000; SameSite=Strict; Secure`;
    return getDeviceId() || deviceId;
  };

  const getTimeString = (): string =>
    new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');

  const isObject = (value: unknown): value is Record<string, unknown> =>
    typeof value === 'object' &&
    value !== null &&
    Object.getPrototypeOf(value) === Object.prototype;

  const normaliseValues = (value: unknown): unknown => {
    if (value === null || value === '') return undefined;
    if (Array.isArray(value)) {
      return value.map(normaliseValues).filter(item => item !== undefined);
    }
    if (isObject(value)) {
      return Object.fromEntries(
        Object.entries(value)
          .map(([key, item]) => [key, normaliseValues(item)])
          .filter(([, item]) => item !== undefined),
      );
    }
    return value;
  };

  const toSnakeCase = (key: string): string => {
    let result = '';

    for (let index = 0; index < key.length; index += 1) {
      const character = key[index];
      if (/[A-Z0-9]/.test(character) && key[index - 1] !== '_') {
        result += `_${character.toLowerCase()}`;
      } else {
        result += character;
      }
    }

    return result;
  };

  const transformKeys = (value: unknown): unknown => {
    if (Array.isArray(value)) return value.map(transformKeys);
    if (isObject(value)) {
      return Object.fromEntries(
        Object.entries(value).map(([key, item]) => [
          toSnakeCase(key),
          transformKeys(item),
        ]),
      );
    }
    return value;
  };

  const getBreakpoint = () =>
    window.matchMedia?.('(max-width: 62.9375rem)').matches
      ? 'mobile'
      : 'desktop';

  const getBaseEvent = () => ({
    appName: baseProperties.app.name,
    appType: baseProperties.app.type,
    browserLanguage: navigator.language,
    contentBrand: baseProperties.contentBrand,
    contentCollection: baseProperties.contentCollection,
    destination: baseProperties.destination,
    eventId: generateUUID(),
    eventTime: getTimeString(),
    eventTs: Math.floor(Date.now() / 1000),
    hashedUserId: baseProperties.hashedUserId,
    pageName: baseProperties.pageName,
    producer: baseProperties.producer,
    ...(baseProperties.section && {
      pageSection: baseProperties.section.split('::')[0],
      pageSubsection: baseProperties.section.split('::')[1],
      pageSubsubsection: baseProperties.section.split('::')[2],
    }),
    siteId: baseProperties.siteId,
  });

  const getBagMetadata = (eventCategory: string) => {
    const deviceId = ensureDeviceId();

    return {
      id: generateUUID(),
      bagCorrelationId: deviceId,
      clientName: baseProperties.app.name,
      clientVersion: (baseProperties.app as { version?: string }).version,
      collectionLibraryName,
      collectionLibraryVersion,
      deviceId,
      eventCategory,
      requestTime: getTimeString(),
    };
  };

  const enrichEvent = (
    eventCategory: string,
    event: LiteEventModel,
  ): LiteEventModel => {
    if (eventCategory === 'page-view') {
      return {
        ...event,
        eventName: pageviewEventName,
        pageTitle: document.title,
        referrerUrl: event.referrerUrl || document.referrer,
        url: window.location.href,
      };
    }

    const eventName = [
      event.event?.category,
      event.event?.subcategory,
      event.event?.action,
    ]
      .filter(Boolean)
      .join('.');

    const item = isObject(event.item) ? event.item : undefined;

    return {
      ...event,
      eventName,
      item: item
        ? {
            ...item,
            ...(item.timestamp !== undefined
              ? { timestamp: getTimeString() }
              : {}),
          }
        : undefined,
      referrerUrl: event.referrerUrl || document.referrer,
      url: window.location.href,
    };
  };

  const sendRequest = (eventCategory: string, event: LiteEventModel) => {
    const request = transformKeys(
      normaliseValues({
        bagMetadata: getBagMetadata(eventCategory),
        events: [
          {
            ...getBaseEvent(),
            ...enrichEvent(eventCategory, event),
          },
        ],
      }),
    );
    const body = JSON.stringify(request);
    const blob = new Blob([body], { type: 'application/json' });

    if (typeof navigator.sendBeacon === 'function') {
      navigator.sendBeacon(bagEndpoint, blob);
      return;
    }

    if (typeof fetch === 'function') {
      fetch(bagEndpoint, {
        method: 'POST',
        body: blob,
        headers: { 'Content-Type': 'application/json' },
        keepalive: true,
      }).catch(error => {
        // Keep the Lite page resilient while making failed dispatches visible.
        // eslint-disable-next-line no-console
        console.error('Lite Resonance event dispatch failed', error);
      });
    }
  };

  const sendPageview = () => {
    sendRequest('page-view', {
      ...pageviewProperties,
      eventName: pageviewEventName,
      pageTitle: document.title,
      referrerUrl: pageviewProperties.referrerUrl || document.referrer,
      url: window.location.href,
    });
  };

  const buildViewabilityEvent = (
    componentName: string,
    {
      label,
      link,
      viewThreshold,
      itemTracker,
      groupTracker,
    }: {
      label?: string;
      link?: string;
      viewThreshold?: number;
      itemTracker?: Record<string, unknown>;
      groupTracker?: Record<string, unknown>;
    } = {},
  ): LiteEventModel => ({
    event: {
      action: 'view',
      category: 'viewability',
      grouping: baseProperties.pageName,
      pixelThreshold: viewThreshold,
      subcategory: componentName,
    },
    experience: {
      breakpoint: getBreakpoint(),
      globalPlatform: 'lite',
      isAccount: Boolean(baseProperties.hashedUserId),
    },
    group: {
      ...(groupTracker || {}),
      name: groupTracker?.name || campaignID,
    },
    item: {
      ...(itemTracker || {}),
      ...(label && { label, name: label }),
      ...(link && { link }),
      attribution: baseProperties.producer,
      campaignName: campaignID,
    },
  });

  const dispatchViewabilityEvent = (event: LiteEventModel) => {
    document.dispatchEvent(
      new CustomEvent('viewability', {
        detail: {
          ...event,
          event: {
            category: 'viewability',
            ...(event.event || {}),
          },
          experience: {
            ...event.experience,
            breakpoint: getBreakpoint(),
          },
        },
      }),
    );
  };

  const parseEventAttribute = (
    element: Element,
    attribute: string,
  ): LiteEventModel | null => {
    const value = element.getAttribute(attribute);
    if (!value) return null;

    try {
      const parsed = JSON.parse(value);
      return isObject(parsed) ? (parsed as LiteEventModel) : null;
    } catch {
      return null;
    }
  };

  const observeViewElement = (element: Element) => {
    const event = parseEventAttribute(element, 'data-static-resonance-view');
    if (!event) return;

    const alwaysInView =
      element.getAttribute('data-static-resonance-always-in-view') === 'true';
    let elementObserver: IntersectionObserver | undefined;
    const sendView = () => {
      if (!alwaysInView && sentViewElements.has(element)) return;
      dispatchViewabilityEvent(event);
      if (!alwaysInView) sentViewElements.add(element);
      elementObserver?.unobserve(element);
    };

    if (alwaysInView) {
      window.setTimeout(sendView, 1000);
      return;
    }

    const viewThreshold = Number(event.event?.pixelThreshold);
    const threshold =
      Number.isFinite(viewThreshold) && viewThreshold > 1
        ? viewThreshold / 100
        : viewThreshold || 0.5;
    elementObserver = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          const timer = viewTimers.get(element);
          if (!entry.isIntersecting) {
            if (timer) window.clearTimeout(timer);
            viewTimers.delete(element);
            return;
          }

          if (!timer) {
            const timeout = window.setTimeout(() => {
              sendView();
              viewTimers.delete(element);
            }, 1000);
            viewTimers.set(element, timeout);
          }
        });
      },
      { threshold },
    );

    elementObserver.observe(element);
  };

  const initialiseViewTracking = () => {
    const viewElements = document.querySelectorAll(
      '[data-static-resonance-view]',
    );
    viewElements.forEach(element => observeViewElement(element));

    if (typeof MutationObserver === 'function') {
      const mutationObserver = new MutationObserver(mutations => {
        mutations.forEach(mutation => {
          mutation.addedNodes.forEach(node => {
            if (node.nodeType !== 1) return;
            const element = node as Element;
            if (element.matches?.('[data-static-resonance-view]')) {
              observeViewElement(element);
            }
            element
              .querySelectorAll?.('[data-static-resonance-view]')
              .forEach(child => observeViewElement(child));
          });
        });
      });
      if (document.body) {
        mutationObserver.observe(document.body, {
          childList: true,
          subtree: true,
        });
      }
    }
  };

  const initialiseClickTracking = () => {
    document.addEventListener('click', event => {
      let element = event.target instanceof Element ? event.target : undefined;
      while (element) {
        if (element.hasAttribute('data-static-resonance-click')) break;
        element = element.parentElement || undefined;
      }

      if (!element) return;

      const eventModel = parseEventAttribute(
        element,
        'data-static-resonance-click',
      );
      if (!eventModel) return;

      const href = element.closest?.('a')?.href;
      if (sentClickElements.has(element)) return;
      sentClickElements.add(element);
      if (href && !eventModel.item?.link) {
        eventModel.item = { ...(eventModel.item || {}), link: href };
      }
      dispatchViewabilityEvent({
        ...eventModel,
        event: {
          ...(eventModel.event || {}),
          action: 'select',
          category: 'viewability',
        },
        experience: {
          ...(eventModel.experience || {}),
          breakpoint: getBreakpoint(),
        },
      });
    });
  };

  const sendCustomEvent = (eventName?: string, label?: string) => {
    if (!eventName || !campaignID) return;

    dispatchViewabilityEvent(
      buildViewabilityEvent(eventName, {
        label,
        itemTracker: label ? { label } : undefined,
      }),
    );
  };

  const initialiseConnectionTracking = () => {
    const { connection } = navigator as Navigator & {
      connection?: ConnectionInformation;
    };
    const getNetworkType = () => {
      const effectiveType = connection?.effectiveType || 'unknown';
      return ['slow-2g', '2g', '3g', '4g', '5g'].includes(effectiveType)
        ? effectiveType
        : 'unknown';
    };

    if (!hasTrackedNetworkType) {
      sendCustomEvent('network-effective-type', getNetworkType());
      hasTrackedNetworkType = true;
    }

    window.addEventListener('online', () => {
      const now = Date.now();
      const isVisible = document.visibilityState === 'visible';
      if (
        !previousIsOnline &&
        isVisible &&
        now - lastBackOnlineEventTime >= 10000
      ) {
        lastBackOnlineEventTime = now;
        sendCustomEvent('network-connection-back-online', getNetworkType());
      }
      previousIsOnline = true;
    });
    window.addEventListener('offline', () => {
      previousIsOnline = false;
    });
    connection?.addEventListener?.('change', () => {
      if (!hasTrackedNetworkType) {
        sendCustomEvent('network-effective-type', getNetworkType());
        hasTrackedNetworkType = true;
      }
    });
  };

  const initialiseScrollTracking = () => {
    let componentName: string | null = null;
    if (pageType === 'home') {
      componentName = 'homepage-scroll-depth';
    } else if (articlePageTypes.includes(pageType)) {
      componentName = 'article-scroll-depth';
    }

    const mainElement =
      document.querySelector<HTMLElement>('main[role="main"]');
    if (!componentName || !mainElement) return;

    const header = document.querySelector('header');
    const footer = document.querySelector('footer');
    let startY = 0;
    let endY = 0;
    if (pageType === 'home') {
      startY = header
        ? header.getBoundingClientRect().bottom + window.scrollY
        : 0;
      endY = footer
        ? footer.getBoundingClientRect().top + window.scrollY
        : document.documentElement.scrollHeight;
    } else {
      const heroFigure = mainElement.querySelector('figure');
      startY = heroFigure
        ? heroFigure.getBoundingClientRect().bottom + window.scrollY
        : mainElement.getBoundingClientRect().top + window.scrollY;
      endY =
        mainElement.getBoundingClientRect().top +
        window.scrollY +
        mainElement.offsetHeight;
    }
    const sentThresholds = new Set<number>();

    const checkDepth = () => {
      const trackingHeight = endY - startY;
      if (trackingHeight <= 0) return;
      const viewportBottom = window.scrollY + window.innerHeight;
      const depth = Math.min(
        100,
        Math.max(0, ((viewportBottom - startY) / trackingHeight) * 100),
      );

      [25, 50, 75, 100].forEach(threshold => {
        if (depth < threshold || sentThresholds.has(threshold)) return;
        sentThresholds.add(threshold);
        dispatchViewabilityEvent(
          buildViewabilityEvent(`${componentName}-${threshold}`),
        );
      });
    };

    let ticking = false;
    const handleScroll = () => {
      if (ticking) return;
      ticking = true;
      const schedule = window.requestAnimationFrame
        ? window.requestAnimationFrame.bind(window)
        : window.setTimeout.bind(window);
      schedule(() => {
        checkDepth();
        ticking = false;
      });
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
  };

  const initialiseAdditionalEvents = () => {
    initialiseConnectionTracking();
    window.addEventListener('appinstalled', () => {
      if (hasTrackedPwaInstall) return;
      hasTrackedPwaInstall = true;
      sendCustomEvent('pwa-installed');
    });
    window.addEventListener('resonance-custom-event', (event: Event) => {
      const customEvent = event as CustomEvent;
      const { eventName, data } = customEvent.detail || {};
      sendCustomEvent(eventName, data);
    });
    window.addEventListener('resonance-swipe', (event: Event) => {
      const customEvent = event as CustomEvent;
      if (customEvent.detail) dispatchViewabilityEvent(customEvent.detail);
    });

    try {
      if (localStorage.getItem('offline_page_visit') === 'true') {
        sendCustomEvent(
          'pwa-offline-page-view',
          (navigator as Navigator & { connection?: ConnectionInformation })
            .connection?.effectiveType || 'unknown',
        );
        localStorage.removeItem('offline_page_visit');
      }
    } catch {
      // Storage is optional and may be unavailable.
    }
  };

  document.addEventListener('viewability', (event: Event) => {
    const { detail } = event as CustomEvent<LiteEventModel>;
    if (detail) sendRequest('viewability', detail);
  });

  sendPageview();
  initialiseAdditionalEvents();

  const initialiseDomTracking = () => {
    initialiseViewTracking();
    initialiseClickTracking();
    initialiseScrollTracking();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initialiseDomTracking, {
      once: true,
    });
  } else {
    initialiseDomTracking();
  }
};

export default initialiseLiteResonance;
