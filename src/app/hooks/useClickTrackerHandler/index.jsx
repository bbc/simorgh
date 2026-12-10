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
import useTrackingToggle from '../useTrackingToggle';
import { sendEventBeacon } from '../../components/ATIAnalytics/beacon/index';
import { ServiceContext } from '../../contexts/ServiceContext';
import { isValidClick } from './clickTypes';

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

  return useCallback(
    async event => {
      const nextPageUrl = event?.currentTarget?.href;
      const trackingIdentifier = nextPageUrl || componentName;
      const wasClicked = clickedIdentifier === trackingIdentifier;

      const shouldRegisterClick = [
        trackingIsEnabled,
        // count legitimate repeat clicks; optimizely calculates unique users
        trackRepeatClicks || !wasClicked,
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
            event.preventDefault();
          }

          if (optimizely && experimentVariant) {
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
            if (nextPageUrl && !preventNavigation) {
              if (optimizely) {
                optimizely.close();
              }
              window.location.assign(nextPageUrl);
            }
          }
        }
      }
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
      additionalOptimizelyEvents,
      additionalExperimentAttributions,
      trackRepeatClicks,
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
