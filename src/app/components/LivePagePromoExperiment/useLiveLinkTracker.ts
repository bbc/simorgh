import { use, useCallback } from 'react';
import { OptimizelyContext } from '@optimizely/react-sdk';
import { RequestContext } from '#app/contexts/RequestContext';
import { ServiceContext } from '#app/contexts/ServiceContext';
import { ARTICLE_PAGE } from '#app/routes/utils/pageTypes';
import useTrackingToggle from '#app/hooks/useTrackingToggle';
import makeRelativeUrlPath from '#app/lib/utilities/makeRelativeUrlPath';
import { LIVE_PAGE_PROMO_EXPERIMENT_SERVICES } from './config';
import { hasEnrolled, isWithinActivationVisit } from './engagementTracking';

const trackedEvents = new WeakSet<object>();

const isLivePageUrl = (href: string) => {
  const destination = new URL(href, window.location.origin);
  const isBBCUrl =
    destination.origin === window.location.origin ||
    destination.hostname === 'www.test.bbc.com' ||
    makeRelativeUrlPath(destination.href)?.startsWith('/');
  const [, service, pageType, id] = destination.pathname.split('/');
  return Boolean(isBBCUrl && service && pageType === 'live' && id);
};

const useLiveLinkTracker = () => {
  const { optimizely } = use(OptimizelyContext);
  const { pageType, isAmp, isLite, isApp } = use(RequestContext);
  const { service } = use(ServiceContext);
  const { trackingIsEnabled } = useTrackingToggle('live-link-click');

  return useCallback(
    (href?: string, event?: object) => {
      const userId = optimizely?.user.id;
      if (
        !href ||
        !optimizely ||
        !userId ||
        !trackingIsEnabled ||
        isAmp ||
        isLite ||
        isApp ||
        pageType !== ARTICLE_PAGE ||
        !LIVE_PAGE_PROMO_EXPERIMENT_SERVICES.includes(service) ||
        !hasEnrolled() ||
        !isWithinActivationVisit({ userId, now: Date.now() })
      ) {
        return null;
      }

      if (!isLivePageUrl(href)) return null;

      if (event && trackedEvents.has(event)) return optimizely;
      optimizely.track('live-link-click', userId, optimizely.user.attributes);
      if (event) trackedEvents.add(event);
      return optimizely;
    },
    [optimizely, trackingIsEnabled, isAmp, isLite, isApp, pageType, service],
  );
};

export default useLiveLinkTracker;
