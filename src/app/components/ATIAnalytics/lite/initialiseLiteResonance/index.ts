import { Resonance } from '@bbc/resonance';
import { isMobile } from '#app/legacy/containers/PageHandlers/withOptimizelyProvider/userAttributes';
import getEffectiveNetworkType from '#app/lib/utilities/getEffectiveNetworkType';
import {
  STATIC_RESONANCE_ALWAYS_IN_VIEW,
  STATIC_RESONANCE_CLICK_TRACKING,
  STATIC_RESONANCE_VIEW_TRACKING,
} from '#app/lib/analyticsUtils/analytics.const';
import type { ResonanceBeaconConfig } from '../../types';
import type { ResonanceEventModel } from '../../resonance/types';

export type LiteResonanceConfig = {
  resonanceParams: ResonanceBeaconConfig;
  connectionTypeEvent?: ResonanceEventModel;
};

declare global {
  interface Window {
    bbcLiteResonanceConfig?: LiteResonanceConfig;
  }
}

// Must match the event name Resonance's ViewabilityEventListener subscribes to.
const VIEWABILITY_EVENT_NAME = 'viewability';
const VIEW_DWELL_TIME_MS = 1000;
const DEFAULT_VIEW_THRESHOLD = 0.5;

// Events are built on the server by buildResonanceEventConfig and serialised into data attributes.
// This file only forwards them to Resonance, so it should not need to know the event schema.
const readEvent = (element: Element, attribute: string) => {
  try {
    return JSON.parse(
      element.getAttribute(attribute) ?? '',
    ) as ResonanceEventModel | null;
  } catch {
    return null;
  }
};

const dispatchEvent = (event: ResonanceEventModel) =>
  document.dispatchEvent(
    new CustomEvent(VIEWABILITY_EVENT_NAME, {
      detail: {
        ...event,
        // The server cannot know the viewport size
        experience: {
          ...event.experience,
          breakpoint: isMobile() ? 'mobile' : 'desktop',
        },
      },
    }),
  );

const trackView = (element: Element) => {
  const event = readEvent(element, STATIC_RESONANCE_VIEW_TRACKING);
  if (!event) return;

  if (element.getAttribute(STATIC_RESONANCE_ALWAYS_IN_VIEW) === 'true') {
    window.setTimeout(() => dispatchEvent(event), VIEW_DWELL_TIME_MS);
    return;
  }

  if (!window.IntersectionObserver) return;

  let dwellTimer: number | undefined;
  const observer = new IntersectionObserver(
    entries => {
      window.clearTimeout(dwellTimer);
      if (!entries[entries.length - 1].isIntersecting) return;

      dwellTimer = window.setTimeout(() => {
        dispatchEvent(event);
        observer.disconnect();
      }, VIEW_DWELL_TIME_MS);
    },
    { threshold: event.event.pixelThreshold ?? DEFAULT_VIEW_THRESHOLD },
  );
  observer.observe(element);
};

const trackClicks = () =>
  document.addEventListener('click', ({ target }) => {
    if (!(target instanceof Element)) return;

    const element = target.closest(`[${STATIC_RESONANCE_CLICK_TRACKING}]`);
    const event =
      element && readEvent(element, STATIC_RESONANCE_CLICK_TRACKING);
    if (!event) return;

    const href = element.closest('a')?.href;
    dispatchEvent({
      ...event,
      item: { ...event.item, link: event.item.link ?? href },
    });
  });

const trackConnectionType = (event?: ResonanceEventModel) => {
  if (!event) return;

  const networkType = getEffectiveNetworkType();
  dispatchEvent({
    ...event,
    item: { ...event.item, label: networkType, name: networkType },
  });
};

export default ({
  resonanceParams,
  connectionTypeEvent,
}: LiteResonanceConfig) => {
  Resonance.initialise(
    resonanceParams.resonanceProperties,
    resonanceParams.baseProperties,
    resonanceParams.pageviewProperties,
  );

  document
    .querySelectorAll(`[${STATIC_RESONANCE_VIEW_TRACKING}]`)
    .forEach(trackView);
  trackClicks();
  trackConnectionType(connectionTypeEvent);
};
