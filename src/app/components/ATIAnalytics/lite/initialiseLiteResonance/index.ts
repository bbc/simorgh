import { Resonance } from '@bbc/resonance';
import type { ResonanceBeaconConfig } from '../../types';
import type { ResonanceEventModel } from '../../resonance/types';

type LiteBaseProperties = ResonanceBeaconConfig['baseProperties'];
type LiteEventOptions = {
  label?: string;
  link?: string;
  viewThreshold?: number;
  itemTracker?: Partial<ResonanceEventModel['item']>;
  groupTracker?: Partial<ResonanceEventModel['group']>;
};

type ConnectionInformation = {
  effectiveType?: string;
  addEventListener?: (type: string, listener: () => void) => void;
};

const RESONANCE_VIEWABILITY_EVENT_NAME = 'viewability';
const VIEWABILITY_DWELL_TIME = 1000;
const ARTICLE_PAGE_TYPES = [
  'article',
  'mediaArticle',
  'MAP',
  'CSP',
  'PGL',
  'STY',
];

const PAGE_CAMPAIGNS: Record<string, string> = {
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
  tv: 'player-episode',
};

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const getBreakpoint = () =>
  window.matchMedia?.('(max-width: 600px)').matches ? 'mobile' : 'desktop';

const parseEventAttribute = (
  element: Element,
  attributeName: string,
): ResonanceEventModel | null => {
  const attributeValue = element.getAttribute(attributeName);

  if (!attributeValue) return null;

  try {
    const parsedValue: unknown = JSON.parse(attributeValue);
    return isObject(parsedValue) ? (parsedValue as ResonanceEventModel) : null;
  } catch {
    return null;
  }
};

const addCommonEventProperties = (
  event: ResonanceEventModel,
  baseProperties: LiteBaseProperties,
): ResonanceEventModel => ({
  ...event,
  event: {
    category: 'viewability',
    ...event.event,
  },
  experience: {
    ...event.experience,
    breakpoint: getBreakpoint(),
    globalPlatform: event.experience?.globalPlatform || 'lite',
    isAccount:
      event.experience?.isAccount ?? Boolean(baseProperties.hashedUserId),
  },
});

const dispatchViewabilityEvent = (
  event: ResonanceEventModel,
  baseProperties: LiteBaseProperties,
) => {
  document.dispatchEvent(
    new CustomEvent(RESONANCE_VIEWABILITY_EVENT_NAME, {
      detail: addCommonEventProperties(event, baseProperties),
    }),
  );
};

const buildViewabilityEvent = (
  baseProperties: LiteBaseProperties,
  campaignID: string,
  componentName: string,
  {
    label,
    link,
    viewThreshold,
    itemTracker = {},
    groupTracker = {},
  }: LiteEventOptions = {},
): ResonanceEventModel => ({
  event: {
    action: 'view',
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
    ...groupTracker,
    name: groupTracker.name || campaignID,
  },
  item: {
    ...itemTracker,
    ...(label && { label, name: label }),
    ...(link && { link }),
    attribution: baseProperties.producer,
    campaignName: campaignID,
  },
});

const initialiseViewTracking = (baseProperties: LiteBaseProperties) => {
  if (!('IntersectionObserver' in window)) return;

  const sentViewElements = new WeakSet<Element>();
  const viewTimers = new WeakMap<Element, number>();

  const observeViewElement = (element: Element) => {
    const event = parseEventAttribute(element, 'data-static-resonance-view');
    if (!event) return;

    const alwaysInView =
      element.getAttribute('data-static-resonance-always-in-view') === 'true';
    let elementObserver: IntersectionObserver | undefined;
    const sendView = () => {
      if (!alwaysInView && sentViewElements.has(element)) return;

      dispatchViewabilityEvent(event, baseProperties);
      if (!alwaysInView) sentViewElements.add(element);
      elementObserver?.unobserve(element);
    };

    if (alwaysInView) {
      window.setTimeout(sendView, VIEWABILITY_DWELL_TIME);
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
            }, VIEWABILITY_DWELL_TIME);
            viewTimers.set(element, timeout);
          }
        });
      },
      { threshold },
    );

    elementObserver.observe(element);
  };

  document
    .querySelectorAll('[data-static-resonance-view]')
    .forEach(element => observeViewElement(element));

  if (!('MutationObserver' in window)) return;

  const mutationObserver = new MutationObserver(mutations => {
    mutations.forEach(mutation => {
      mutation.addedNodes.forEach(node => {
        if (!(node instanceof Element)) return;
        if (node.matches('[data-static-resonance-view]')) {
          observeViewElement(node);
        }
        node
          .querySelectorAll('[data-static-resonance-view]')
          .forEach(element => observeViewElement(element));
      });
    });
  });

  mutationObserver.observe(document.body, { childList: true, subtree: true });
};

const initialiseClickTracking = (baseProperties: LiteBaseProperties) => {
  const sentClickElements = new WeakSet<Element>();

  document.addEventListener('click', event => {
    const { target } = event;
    if (!(target instanceof Element)) return;

    const element = target.closest('[data-static-resonance-click]');
    if (!element || sentClickElements.has(element)) return;

    const resonanceEvent = parseEventAttribute(
      element,
      'data-static-resonance-click',
    );
    if (!resonanceEvent) return;

    const href = element.closest('a')?.href;
    sentClickElements.add(element);
    dispatchViewabilityEvent(
      {
        ...resonanceEvent,
        event: {
          ...resonanceEvent.event,
          action: 'select',
        },
        item: {
          ...resonanceEvent.item,
          ...(href && !resonanceEvent.item?.link && { link: href }),
        },
      },
      baseProperties,
    );
  });
};

const sendCustomEvent = (
  baseProperties: LiteBaseProperties,
  campaignID: string,
  eventName?: string,
  label?: string,
) => {
  if (!eventName || !campaignID) return;

  dispatchViewabilityEvent(
    buildViewabilityEvent(baseProperties, campaignID, eventName, {
      label,
      itemTracker: label ? { label } : undefined,
    }),
    baseProperties,
  );
};

const initialiseConnectionTracking = (
  baseProperties: LiteBaseProperties,
  campaignID: string,
) => {
  const { connection } = navigator as Navigator & {
    connection?: ConnectionInformation;
  };
  const getNetworkType = () => {
    const effectiveType = connection?.effectiveType || 'unknown';
    return ['slow-2g', '2g', '3g', '4g', '5g'].includes(effectiveType)
      ? effectiveType
      : 'unknown';
  };

  let hasTrackedNetworkType = false;
  let previousIsOnline = true;
  let lastBackOnlineEventTime = 0;

  if (!hasTrackedNetworkType) {
    sendCustomEvent(
      baseProperties,
      campaignID,
      'network-effective-type',
      getNetworkType(),
    );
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
      sendCustomEvent(
        baseProperties,
        campaignID,
        'network-connection-back-online',
        getNetworkType(),
      );
    }
    previousIsOnline = true;
  });
  window.addEventListener('offline', () => {
    previousIsOnline = false;
  });
  connection?.addEventListener?.('change', () => {
    if (!hasTrackedNetworkType) {
      sendCustomEvent(
        baseProperties,
        campaignID,
        'network-effective-type',
        getNetworkType(),
      );
      hasTrackedNetworkType = true;
    }
  });
};

const initialiseScrollTracking = (
  baseProperties: LiteBaseProperties,
  campaignID: string,
  pageType: string,
) => {
  let componentName: string | null = null;
  if (pageType === 'home') {
    componentName = 'homepage-scroll-depth';
  } else if (ARTICLE_PAGE_TYPES.includes(pageType)) {
    componentName = 'article-scroll-depth';
  }

  const mainElement = document.querySelector<HTMLElement>('main[role="main"]');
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
        buildViewabilityEvent(
          baseProperties,
          campaignID,
          `${componentName}-${threshold}`,
        ),
        baseProperties,
      );
    });
  };

  let ticking = false;
  const handleScroll = () => {
    if (ticking) return;
    ticking = true;
    const schedule = window.requestAnimationFrame
      ? window.requestAnimationFrame.bind(window)
      : (callback: FrameRequestCallback) => window.setTimeout(callback, 0);
    schedule(() => {
      checkDepth();
      ticking = false;
    });
  };

  handleScroll();
  window.addEventListener('scroll', handleScroll, { passive: true });
};

const initialiseAdditionalEventTracking = (
  baseProperties: LiteBaseProperties,
  campaignID: string,
) => {
  initialiseConnectionTracking(baseProperties, campaignID);

  let hasTrackedPwaInstall = false;
  window.addEventListener('appinstalled', () => {
    if (hasTrackedPwaInstall) return;
    hasTrackedPwaInstall = true;
    sendCustomEvent(baseProperties, campaignID, 'pwa-installed');
  });

  window.addEventListener('resonance-custom-event', event => {
    const customEvent = event as CustomEvent<{
      eventName?: string;
      data?: string;
      name?: string;
      value?: string;
    }>;
    const { eventName, data, name, value } = customEvent.detail || {};
    sendCustomEvent(
      baseProperties,
      campaignID,
      eventName || name,
      data || value,
    );
  });

  window.addEventListener('resonance-swipe', event => {
    const { detail } = event as CustomEvent<
      ResonanceEventModel | { direction?: string }
    >;
    if (isObject(detail) && isObject(detail.event)) {
      dispatchViewabilityEvent(detail as ResonanceEventModel, baseProperties);
      return;
    }

    sendCustomEvent(
      baseProperties,
      campaignID,
      'swipe',
      isObject(detail) && typeof detail.direction === 'string'
        ? detail.direction
        : undefined,
    );
  });

  try {
    if (localStorage.getItem('offline_page_visit') === 'true') {
      sendCustomEvent(
        baseProperties,
        campaignID,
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

const initialiseLiteResonance = (
  resonanceParams: ResonanceBeaconConfig,
  pageType: string,
) => {
  try {
    Resonance.initialise(
      resonanceParams.resonanceProperties,
      resonanceParams.baseProperties,
      resonanceParams.pageviewProperties,
    );
  } catch (error) {
    throw new Error(`Error initialising Resonance: ${error}`);
  }

  const { baseProperties } = resonanceParams;
  const campaignID = PAGE_CAMPAIGNS[pageType] || pageType;

  initialiseViewTracking(baseProperties);
  initialiseClickTracking(baseProperties);
  initialiseScrollTracking(baseProperties, campaignID, pageType);
  initialiseAdditionalEventTracking(baseProperties, campaignID);
};

export default initialiseLiteResonance;
