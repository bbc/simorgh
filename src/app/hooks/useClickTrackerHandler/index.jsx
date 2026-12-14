/* eslint-disable no-console */
import { use, useCallback, useState } from 'react';
import { OptimizelyContext } from '@optimizely/react-sdk';
import extractATITrackingProps from '#app/lib/analyticsUtils/extractATITrackingProps';
import {
  CLICK_EVENT,
  STATIC_REVERB_CLICK_TRACKING,
} from '#app/lib/analyticsUtils/analytics.const';
import { RequestContext } from '#app/contexts/RequestContext';
import useHydrationDetection from '#app/hooks/useHydrationDetection';
import constructReverbUrl from '#app/lib/analyticsUtils/staticATITracking/constructReverbUrl';
import dispatchViewabilityEvent from '#app/components/ATIAnalytics/resonance/dispatchResonanceEvent';
import buildResonanceEventConfig from '#app/components/ATIAnalytics/resonance/buildResonanceEventConfig';
import { hasEnrolled } from '#app/components/LivePagePromoExperiment/engagementTracking';
import useLiveLinkTracker from '#app/components/LivePagePromoExperiment/useLiveLinkTracker';
import {
  LIVE_PAGE_PROMO_EXPERIMENT_NAME,
  LIVE_PAGE_PROMO_EXPERIMENT_SERVICES,
} from '#app/components/LivePagePromoExperiment/config';
import useTrackingToggle from '../useTrackingToggle';
import { sendEventBeacon } from '../../components/ATIAnalytics/beacon/index';
import { ServiceContext } from '../../contexts/ServiceContext';
import { isNotModifiedLeftClick, isValidClick } from './clickTypes';

// allowlist of onward journey components that should feed the total oj clicks event
const OJ_COMPONENT_NAMES = [
  'midarticle-mostread',
  'top-stories',
  'features',
  'related-content',
  'most-read',
  'topic-discovery-curation-grid-promo',
  'topics',
  'topic-discovery-more-about-link',
  'location-based-topic-oj',
  'portrait-video-carousel-article',
  'video-curation-grid',
  'top-bar-oj',
  'top-bar-live-promo',
];

// handle the total oj clicks event to specific onward journey experiments
const OJ_OPTIMIZELY_EXPERIMENTS = ['test_page_views_aa_3'];

const OJ_OPTIMIZELY_CLICK_EVENTS = ['oj_clicks'];

// only fire the total oj clicks event when the component and experiment are in scope
const shouldTrackOjClick = (componentName, experimentName) =>
  OJ_COMPONENT_NAMES.includes(componentName) &&
  OJ_OPTIMIZELY_EXPERIMENTS.includes(experimentName);

const useClickTrackerHandler = (eventTrackingData = {}) => {
  const {
    isDismissal,
    additionalOptimizelyEvents = [],
    additionalExperimentAttributions = [],
    trackRepeatClicks = false,
  } = eventTrackingData;
  const {
    pageIdentifier,
    producerId,
    platform,
    statsDestination,
    componentName,
    campaignID,
    format,
    advertiserID,
    url,
    detailedPlacement,
    producerName,
    preventNavigation,
    sendOptimizelyEvents,
    optimizelyComponentName,
    experimentName,
    experimentVariant,
    groupTracker,
    itemTracker,
    isSignedIn,
    hashedId,
    isPersonalisationOn,
  } = extractATITrackingProps({ eventTrackingData, eventType: CLICK_EVENT });

  const { trackingIsEnabled } = useTrackingToggle(componentName);
  const [clickedIdentifier, setClickedIdentifier] = useState(null);

  const { service, resonanceEnabled } = use(ServiceContext);
  const { optimizely } = use(OptimizelyContext);
  const { isApp } = use(RequestContext);
  const trackLiveLink = useLiveLinkTracker();

  return useCallback(
    async event => {
      const nextPageUrl = event?.currentTarget?.href;
      // The apps only intercept native link taps, so on app pages the browser
      // navigates instead of us. The app opens the link as a new screen and
      // keeps this page alive, so the tracking request can still complete.
      const isNavigationHandledByApp = Boolean(
        isApp && nextPageUrl && !preventNavigation,
      );
      const trackingIdentifier = nextPageUrl || componentName;
      const wasClicked = clickedIdentifier === trackingIdentifier;
      const trackExistingOjExperiment =
        optimizely &&
        experimentVariant &&
        sendOptimizelyEvents &&
        experimentName !== LIVE_PAGE_PROMO_EXPERIMENT_NAME &&
        shouldTrackOjClick(componentName, experimentName);
      const trackLivePromoExperiment =
        optimizely &&
        LIVE_PAGE_PROMO_EXPERIMENT_SERVICES.includes(service) &&
        OJ_COMPONENT_NAMES.includes(componentName) &&
        hasEnrolled();
      const trackOjClick =
        trackExistingOjExperiment || trackLivePromoExperiment;

      const shouldRegisterClick = [
        trackingIsEnabled,
        trackRepeatClicks || !wasClicked || (!isDismissal && trackOjClick),
        isDismissal || isValidClick(event),
      ].every(Boolean);

      if (shouldRegisterClick) {
        setClickedIdentifier(trackingIdentifier);

        const shouldSendEvent = [
          campaignID,
          componentName,
          pageIdentifier,
          platform,
          producerId,
          producerName,
          service,
          statsDestination,
        ].every(Boolean);

        if (shouldSendEvent) {
          if (!isDismissal) {
            event.stopPropagation();

            if (
              !isNavigationHandledByApp &&
              (!preventNavigation || isNotModifiedLeftClick(event))
            ) {
              event.preventDefault();
            }
          }

          if (optimizely && experimentVariant && sendOptimizelyEvents) {
            const overrideAttributes = optimizely?.user.attributes;

            if (experimentVariant !== 'off') {
              optimizely.track(
                `${optimizelyComponentName || componentName}-clicks`,
                optimizely.user.id,
                overrideAttributes,
              );
              additionalOptimizelyEvents.forEach(eventName => {
                optimizely.track(
                  eventName,
                  optimizely.user.id,
                  overrideAttributes,
                );
              });
            }
          }

          if (trackOjClick) {
            OJ_OPTIMIZELY_CLICK_EVENTS.forEach(eventName => {
              optimizely.track(
                eventName,
                optimizely.user.id,
                optimizely.user.attributes,
              );
            });
          }

          const liveLinkOptimizely = !isDismissal && trackLiveLink(nextPageUrl);

          try {
            const pianoClickTrackingData = {
              type: CLICK_EVENT,
              campaignID,
              componentName,
              format,
              pageIdentifier,
              platform,
              producerId,
              producerName,
              service,
              advertiserID,
              statsDestination,
              url: url || nextPageUrl,
              detailedPlacement,
              ...(groupTracker && { groupTracker }),
              ...(itemTracker && { itemTracker }),
              isSignedIn,
              hashedId,
              isPersonalisationOn,
              ...(experimentVariant &&
                experimentVariant !== 'off' && {
                  experimentName,
                  experimentVariant,
                }),
              ...(additionalExperimentAttributions.length > 0 && {
                additionalExperimentAttributions,
              }),
            };
            await sendEventBeacon(pianoClickTrackingData);
            if (resonanceEnabled) {
              dispatchViewabilityEvent(
                buildResonanceEventConfig({
                  type: CLICK_EVENT,
                  campaignID,
                  componentName,
                  format,
                  pageIdentifier,
                  platform,
                  producerId,
                  producerName,
                  service,
                  advertiserID,
                  statsDestination,
                  url: url || nextPageUrl,
                  detailedPlacement,
                  ...(groupTracker && { groupTracker }),
                  ...(itemTracker && { itemTracker }),
                  isSignedIn,
                  hashedId,
                  ...(experimentVariant &&
                    experimentVariant !== 'off' && {
                      experimentName,
                      experimentVariant,
                    }),
                }),
              );
            }
          } finally {
            if (
              nextPageUrl &&
              !preventNavigation &&
              !isNavigationHandledByApp
            ) {
              try {
                if (optimizely) {
                  if (liveLinkOptimizely || trackLivePromoExperiment) {
                    await optimizely.close();
                  } else {
                    optimizely.close();
                  }
                }
              } finally {
                window.location.assign(nextPageUrl);
              }
            }
          }

          if (trackLivePromoExperiment || liveLinkOptimizely) return optimizely;
        }
      }
      return null;
    },
    [
      componentName,
      clickedIdentifier,
      trackingIsEnabled,
      isDismissal,
      campaignID,
      pageIdentifier,
      platform,
      producerId,
      producerName,
      service,
      statsDestination,
      optimizely,
      experimentVariant,
      sendOptimizelyEvents,
      experimentName,
      optimizelyComponentName,
      format,
      advertiserID,
      url,
      detailedPlacement,
      groupTracker,
      itemTracker,
      isSignedIn,
      hashedId,
      isPersonalisationOn,
      resonanceEnabled,
      preventNavigation,
      trackLiveLink,
      additionalOptimizelyEvents,
      additionalExperimentAttributions,
      trackRepeatClicks,
      isApp,
    ],
  );
};

export default (eventTrackingData = {}) => {
  const { isAmp } = use(RequestContext);
  const isHydrated = useHydrationDetection();

  const clickTracker = useClickTrackerHandler(eventTrackingData);

  const enableStaticTracking = !isHydrated && !isAmp;
  const reverbStaticUrl = constructReverbUrl({
    eventTrackingData,
    eventType: CLICK_EVENT,
  });

  return {
    ...(enableStaticTracking && {
      [STATIC_REVERB_CLICK_TRACKING]: reverbStaticUrl,
    }),
    ...(isHydrated && { onClick: clickTracker }),
  };
};
