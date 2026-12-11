import { use, useEffect } from 'react';
import { OptimizelyContext } from '@optimizely/react-sdk';
import Cookie from 'js-cookie';
import { CKNS_MVT_COOKIE_NAME } from '#app/lib/utilities/getOrCreateCknsMvtCookie';
import isLive from '#lib/utilities/isLive';
import nodeLogger from '#lib/logger.node';
import { getReturnVisitEvents, hasEnrolled } from './engagementTracking';

const logger = nodeLogger(__filename);

const ReturnVisitTracking = ({
  pageType,
  url,
}: {
  pageType: string;
  url: string;
}) => {
  const { optimizely } = use(OptimizelyContext);

  useEffect(() => {
    if (isLive() || !optimizely || !hasEnrolled()) return undefined;

    let active = true;
    optimizely
      .onReady()
      .then(({ success }) => {
        if (!success) {
          logger.error('live_promo_return_tracking_sdk_not_ready');
          return;
        }

        const userId = Cookie.get(CKNS_MVT_COOKIE_NAME);
        if (active && userId && userId === optimizely.user.id) {
          getReturnVisitEvents({
            userId,
            pageType,
            url,
            now: Date.now(),
          }).forEach(eventName => optimizely.track(eventName));
        }
      })
      .catch(error => {
        logger.error('live_promo_return_tracking_sdk_error', { error });
      });

    return () => {
      active = false;
    };
  }, [optimizely, pageType, url]);

  return null;
};

export default ReturnVisitTracking;
