import { use, useEffect } from 'react';
import { OptimizelyContext } from '@optimizely/react-sdk';
import { enums, ListenerPayload } from '@optimizely/optimizely-sdk';
import Cookie from 'js-cookie';
import { RequestContext } from '#app/contexts/RequestContext';
import { ARTICLE_PAGE } from '#app/routes/utils/pageTypes';
import { CKNS_MVT_COOKIE_NAME } from '#app/lib/utilities/getOrCreateCknsMvtCookie';
import { LIVE_PAGE_PROMO_EXPERIMENT_NAME } from './config';
import { recordEnrollment } from './enrollment';
import getEngagementEvents from './engagementTracking';

type DecisionInfo = {
  flagKey?: string;
  experimentKey?: string;
  variationKey?: string;
  decisionEventDispatched?: boolean;
};

const useLivePromoDecisionTracking = () => {
  const { optimizely } = use(OptimizelyContext);
  const { pageType, pathname } = use(RequestContext);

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

        if (pageType === ARTICLE_PAGE) recordEnrollment();

        const userId = Cookie.get(CKNS_MVT_COOKIE_NAME);
        if (userId) {
          getEngagementEvents({
            userId,
            pageType,
            url: window.location.pathname + window.location.search,
            now: Date.now(),
          }).forEach(eventName => optimizely.track(eventName));
        }
      },
    );

    return () => {
      optimizely.notificationCenter.removeNotificationListener(listenerId);
    };
  }, [optimizely, pageType, pathname]);
};

export default useLivePromoDecisionTracking;
