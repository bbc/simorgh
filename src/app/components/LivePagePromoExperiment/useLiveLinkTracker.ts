import { use, useCallback } from 'react';
import { OptimizelyContext } from '@optimizely/react-sdk';
import { RequestContext } from '#app/contexts/RequestContext';
import { ServiceContext } from '#app/contexts/ServiceContext';
import { ARTICLE_PAGE } from '#app/routes/utils/pageTypes';
import useTrackingToggle from '#app/hooks/useTrackingToggle';
import isLive from '#app/lib/utilities/isLive';
import makeRelativeUrlPath from '#app/lib/utilities/makeRelativeUrlPath';
import { LIVE_PAGE_PROMO_EXPERIMENT_SERVICES } from './config';
import { hasEnrolled } from './enrollment';
import { isWithinActivationVisit } from './engagementTracking';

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
    (href?: string) => {
      const userId = optimizely?.user.id;
      if (
        !href ||
        !optimizely ||
        !userId ||
        !trackingIsEnabled ||
        isLive() ||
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

      optimizely.track('live-link-click', userId, optimizely.user.attributes);
      return optimizely;
    },
    [optimizely, trackingIsEnabled, isAmp, isLite, isApp, pageType, service],
  );
};

export default useLiveLinkTracker;
