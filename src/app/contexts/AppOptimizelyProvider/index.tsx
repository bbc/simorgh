import { PropsWithChildren, use } from 'react';
import {
  createInstance,
  OptimizelyProvider,
  setLogger,
} from '@optimizely/react-sdk';
import { enums, ListenerPayload } from '@optimizely/optimizely-sdk';
import Cookie from 'js-cookie';
import isLive from '#lib/utilities/isLive';
import onClient from '#lib/utilities/onClient';
import { getEnvConfig } from '#app/lib/utilities/getEnvConfig';
import isOperaProxy from '#app/lib/utilities/isOperaProxy';
import getOrCreateCknsMvtCookie, {
  CKNS_MVT_COOKIE_NAME,
} from '#app/lib/utilities/getOrCreateCknsMvtCookie';
import { notifyDecision } from '#app/lib/optimizelyDecisionStore';
import sendOptimizelyActivationEvent from '#app/lib/analyticsUtils/sendOptimizelyActivationEvent';
import { getActivationTrackingData } from '#app/lib/analyticsUtils/activationTrackingData';
import { TOKEN_COOKIE_NAME } from '#app/lib/uasApi/tokenRefresh/tokenManager';
import { ARTICLE_PAGE } from '#app/routes/utils/pageTypes';
import { LIVE_PAGE_PROMO_EXPERIMENT_NAME } from '#app/components/LivePagePromoExperiment/config';
import { recordEnrollment } from '#app/components/LivePagePromoExperiment/enrollment';
import { RequestContext } from '#contexts/RequestContext';
import { ServiceContext } from '#contexts/ServiceContext';
import isCypress from './isCypress';
import registerVisitActivity from './visitTracking';
import { getClientTimeOfDay, getReferrer, isMobile } from './userAttributes';
import getEngagementEvents from './engagementTracking';

const PAGE_VIEW_EVENT_NAME = 'page-views';
const SIGNED_IN_PAGE_VIEW_EVENT_NAME = 'signed-in-page-views';
const VISIT_EVENT_NAME = 'visit';
let lastTrackedUrl: string | null = null;
const isInCypress = isCypress();
const isStoryBook = process.env.STORYBOOK;
const disableOptimizely = isStoryBook || isInCypress;
let currentPageType: string | undefined;

if (isLive() || isInCypress) {
  setLogger(null);
}

const getUserId = () => {
  if (disableOptimizely || !onClient() || isOperaProxy()) return null;

  // Create the cookie here rather than relying on UserContextProvider, which renders
  // below this provider, so first-time visitors get an ID before Optimizely reads it
  return getOrCreateCknsMvtCookie();
};

const isSignedIn = () => {
  if (disableOptimizely || !onClient() || isOperaProxy()) return false;
  return Boolean(Cookie.get(TOKEN_COOKIE_NAME));
};

const optimizely = createInstance({
  sdkKey: getEnvConfig().SIMORGH_OPTIMIZELY_SDK_KEY,
  eventBatchSize: 10,
  eventFlushInterval: 100,
});

type DecisionInfo = {
  flagKey?: string;
  experimentKey?: string;
  variationKey?: string;
  decisionEventDispatched?: boolean;
};

// Optimizely reports a decision in one of two shapes depending on the experiment type.
// We normalise both into a single `decisionKey` + `impressionDispatched` so the rest
// of the app doesn't need to know which type it was:
// - Client-side (Flags/decide API): uses `flagKey`; an impression is only counted
//   when `decisionEventDispatched` is true.
// - Server-side (legacy activate API): uses `experimentKey` (the rule key) and
//   always counts an impression.
const resolveDecision = (decisionInfo?: DecisionInfo) => {
  const clientSideFlagKey = decisionInfo?.flagKey;
  const serverSideRuleKey = decisionInfo?.experimentKey;
  const isClientSideDecision = Boolean(clientSideFlagKey);

  return isClientSideDecision
    ? {
        decisionKey: clientSideFlagKey,
        impressionDispatched: Boolean(decisionInfo?.decisionEventDispatched),
      }
    : {
        decisionKey: serverSideRuleKey,
        impressionDispatched: Boolean(serverSideRuleKey),
      };
};

optimizely?.notificationCenter?.addNotificationListener(
  enums.NOTIFICATION_TYPES.DECISION,
  (notification: ListenerPayload & { decisionInfo?: DecisionInfo }) => {
    if (!onClient()) return;

    const { decisionInfo } = notification;
    const variationKey = decisionInfo?.variationKey;
    const { decisionKey, impressionDispatched } = resolveDecision(decisionInfo);

    if (decisionKey && variationKey && variationKey !== 'off') {
      const isNewDecision = notifyDecision(decisionKey);

      if (impressionDispatched) {
        if (
          decisionKey === LIVE_PAGE_PROMO_EXPERIMENT_NAME &&
          currentPageType === ARTICLE_PAGE
        ) {
          recordEnrollment();
        }
        if (isNewDecision) {
          const activationTrackingData = getActivationTrackingData();
          sendOptimizelyActivationEvent({
            experimentName: decisionKey,
            experimentVariant: variationKey,
            ...activationTrackingData,
          });
        }

        const currentUrl = window.location.pathname + window.location.search;
        if (currentUrl !== lastTrackedUrl) {
          lastTrackedUrl = currentUrl;

          const now = Date.now();
          const newVisit = registerVisitActivity(now);

          // the visit (denominator) must be sent before the page view (numerator)
          // so the page view falls inside Optimizely's ratio metric attribution window
          if (newVisit) {
            optimizely.track(VISIT_EVENT_NAME);
          }

          optimizely.track(PAGE_VIEW_EVENT_NAME);

          // proxy metric for sign-in experiments: additional to page-views,
          // fired only when the user is in a signed-in state
          if (isSignedIn()) {
            optimizely.track(SIGNED_IN_PAGE_VIEW_EVENT_NAME);
          }
        }

        const userId = Cookie.get(CKNS_MVT_COOKIE_NAME);
        if (decisionKey === LIVE_PAGE_PROMO_EXPERIMENT_NAME && userId) {
          getEngagementEvents({
            userId,
            pageType: currentPageType,
            url: currentUrl,
            now: Date.now(),
          }).forEach(eventName => optimizely.track(eventName));
        }
      }
    }
  },
);

const AppOptimizelyProvider = ({ children }: PropsWithChildren) => {
  if (disableOptimizely) return children;

  const { service } = use(ServiceContext);
  const { country, pageType } = use(RequestContext);
  currentPageType = pageType;

  return (
    <OptimizelyProvider
      optimizely={optimizely}
      isServerSide
      timeout={1000}
      user={{
        id: getUserId(),
        attributes: {
          country: country ?? null,
          service,
          mobile: isMobile(),
          referrer: getReferrer(),
          timeOfDay: getClientTimeOfDay(),
        },
      }}
    >
      {children}
    </OptimizelyProvider>
  );
};

export default AppOptimizelyProvider;
