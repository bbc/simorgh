import { use, useEffect } from 'react';

import { enums, ListenerPayload } from '@optimizely/optimizely-sdk';
import { OptimizelyContext } from '@optimizely/react-sdk';
import Cookie from 'js-cookie';

import { RequestContext } from '#app/contexts/RequestContext';
import { CKNS_MVT_COOKIE_NAME } from '#app/lib/utilities/getOrCreateCknsMvtCookie';
import { LIVE_PAGE_PROMO_EXPERIMENT_NAME } from './config';
import getEngagementEvents from './engagementTracking';

type DecisionInfo = {
  flagKey?: string;
  experimentKey?: string;
  variationKey?: string;
  decisionEventDispatched?: boolean;
};

const useLivePromoDecisionTracking = () => {
  const { optimizely } = use(OptimizelyContext);
  const { pageType, pathname, statusCode } = use(RequestContext);

  useEffect(() => {
    if (!optimizely?.notificationCenter) return undefined;

    const listenerId = optimizely.notificationCenter.addNotificationListener(
      enums.NOTIFICATION_TYPES.DECISION,
      (notification: ListenerPayload & { decisionInfo?: DecisionInfo }) => {
        const { decisionInfo } = notification;
        const decisionKey =
          decisionInfo?.flagKey || decisionInfo?.experimentKey;
        const impressionDispatched = decisionInfo?.flagKey
          ? decisionInfo.decisionEventDispatched
          : Boolean(decisionInfo?.experimentKey);
        if (
          decisionKey !== LIVE_PAGE_PROMO_EXPERIMENT_NAME ||
          !decisionInfo?.variationKey ||
          decisionInfo.variationKey === 'off' ||
          !impressionDispatched
        ) {
          return;
        }

        const userId = Cookie.get(CKNS_MVT_COOKIE_NAME);
        if (userId && userId === optimizely.user.id) {
          getEngagementEvents({
            userId,
            pageType,
            statusCode,
            url: window.location.pathname + window.location.search,
            now: Date.now(),
          }).forEach(eventName => optimizely.track(eventName));
        }
      },
    );

    return () => {
      optimizely.notificationCenter.removeNotificationListener(listenerId);
    };
  }, [optimizely, pageType, pathname, statusCode]);
};

export default useLivePromoDecisionTracking;
