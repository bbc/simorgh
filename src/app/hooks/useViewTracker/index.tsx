/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable import/no-unresolved */
/* eslint-disable react-hooks/rules-of-hooks */
import { use, useEffect, useState, useRef, useCallback } from 'react';
import { RequestContext } from '#app/contexts/RequestContext';
import { OptimizelyContext } from '@optimizely/react-sdk';
import {
  STATIC_RESONANCE_ALWAYS_IN_VIEW,
  STATIC_RESONANCE_VIEW_TRACKING,
  STATIC_REVERB_VIEW_TRACKING,
  VIEW_EVENT,
} from '#app/lib/analyticsUtils/analytics.const';
import extractATITrackingProps from '#app/lib/analyticsUtils/extractATITrackingProps';
import { EventTrackingData } from '#app/lib/analyticsUtils/types';
import constructReverbUrl from '#app/lib/analyticsUtils/staticATITracking/constructReverbUrl';
import useTrackingToggle from '../useTrackingToggle';
import { ServiceContext } from '../../contexts/ServiceContext';
import dispatchTrackingRequests, {
  shouldDispatchEventBeacon,
} from '../../lib/analyticsUtils/dispatchTrackingRequests';
import getIntersectionObserver from './getIntersectionObserver';
import buildResonanceEventConfig from '../../components/ATIAnalytics/resonance/buildResonanceEventConfig';
import dispatchViewabilityEvent from '../../components/ATIAnalytics/resonance/dispatchResonanceEvent';

const VIEWED_DURATION_MS = 1000;

type ViewTrackerEventTrackingData = EventTrackingData & {
  viewTrackerKey?: unknown;
};

const getComponentViewTracker = (
  eventTrackingData?: ViewTrackerEventTrackingData,
  isLite = false,
) => {
  const { viewTrackerKey } = eventTrackingData || {};
  const {
    componentName,
    format,
    advertiserID,
    url,
    pageIdentifier,
    platform,
    producerId,
    producerName,
    statsDestination,
    campaignID,
    detailedPlacement,
    sendOptimizelyEvents,
    optimizelyComponentName,
    experimentName,
    experimentVariant,
    groupTracker,
    itemTracker,
    viewThreshold,
    alwaysInView = false,
    isSignedIn,
    hashedId,
    isPersonalisationOn,
  } = extractATITrackingProps({
    eventTrackingData,
    eventType: VIEW_EVENT,
  });
  const { optimizely } = use(OptimizelyContext);

  const observer = useRef(null);
  const timer = useRef(null);
  const [componentHasComeIntoView, setComponentHasComeIntoView] =
    useState(alwaysInView);
  const [eventSent, setEventSent] = useState(false);
  const { trackingIsEnabled } = useTrackingToggle(componentName);

  const { service, resonanceEnabled } = use(ServiceContext);
  const resonanceEvent =
    isLite && resonanceEnabled
      ? JSON.stringify(
          buildResonanceEventConfig({
            pageIdentifier,
            campaignID,
            componentName,
            producerName,
            type: VIEW_EVENT,
            url,
            experimentName,
            experimentVariant,
            itemTracker,
            groupTracker,
            viewThreshold,
            platform,
            isSignedIn,
          }),
        )
      : undefined;

  useEffect(() => {
    setComponentHasComeIntoView(alwaysInView);
    setEventSent(false);
  }, [viewTrackerKey, alwaysInView]);

  useEffect(() => {
    if (componentHasComeIntoView && !timer.current) {
      // @ts-expect-error timer ref won't be null
      timer.current = setTimeout(() => {
        dispatchTrackingRequests({
          optimizelyParameters: {
            optimizely,
            sendOptimizelyEvents,
            experimentVariant,
            componentName,
            optimizelyComponentName,
          },
          reverbParameters: {
            campaignID,
            componentName,
            format,
            pageIdentifier,
            platform,
            producerId,
            producerName,
            service,
            statsDestination,
            type: VIEW_EVENT,
            advertiserID,
            url,
            detailedPlacement,
            isSignedIn,
            hashedId,
            isPersonalisationOn,
            ...(groupTracker && { groupTracker }),
            ...(itemTracker && { itemTracker }),
            ...(experimentVariant &&
              experimentVariant !== 'off' && {
                experimentName,
                experimentVariant,
              }),
          },
          trackingFlags: {
            trackingIsEnabled,
            eventSent,
            alwaysInView,
          },
        });

        // Temporary Resonance dual-run, independent of the Reverb dispatch above (see ticket).
        if (resonanceEnabled) {
          const shouldSendResonanceEvent = shouldDispatchEventBeacon({
            campaignID,
            componentName,
            pageIdentifier,
            platform,
            producerId,
            producerName,
            service,
            statsDestination,
            trackingIsEnabled,
            eventSent,
            alwaysInView,
          });
          if (shouldSendResonanceEvent) {
            dispatchViewabilityEvent(
              buildResonanceEventConfig({
                pageIdentifier,
                campaignID,
                componentName,
                producerName,
                type: VIEW_EVENT,
                url,
                experimentName,
                experimentVariant,
                itemTracker,
                groupTracker,
                viewThreshold,
                platform,
                isSignedIn,
              }),
            );
          }
        }

        if (!alwaysInView) {
          setEventSent(true);

          (observer.current as unknown as IntersectionObserver)?.disconnect();
          observer.current = null;
        }

        timer.current = null;
      }, VIEWED_DURATION_MS);
    } else {
      // @ts-expect-error current timer will not be null
      clearTimeout(timer.current);
      timer.current = null;
    }

    return () => {
      // @ts-expect-error current timer will not be null
      clearTimeout(timer.current);
      timer.current = null;
    };
  }, [
    campaignID,
    componentName,
    format,
    componentHasComeIntoView,
    pageIdentifier,
    platform,
    producerId,
    producerName,
    service,
    resonanceEnabled,
    statsDestination,
    trackingIsEnabled,
    eventSent,
    advertiserID,
    url,
    sendOptimizelyEvents,
    optimizely,
    experimentName,
    experimentVariant,
    detailedPlacement,
    itemTracker,
    groupTracker,
    alwaysInView,
    isSignedIn,
    hashedId,
    isPersonalisationOn,
    viewThreshold,
    optimizelyComponentName,
  ]);
  const viewTracker = useCallback(
    async (element: HTMLElement | null) => {
      if (!element) {
        (observer.current as unknown as IntersectionObserver)?.disconnect();
        observer.current = null;
        return;
      }

      const shouldSetupIntersectionObserver = alwaysInView
        ? false
        : trackingIsEnabled && !eventSent;

      if (shouldSetupIntersectionObserver) {
        if (!observer.current) {
          // @ts-expect-error current element won't be null
          observer.current = await getIntersectionObserver({
            threshold: viewThreshold,
            componentViewStateSetter: setComponentHasComeIntoView,
          });
        }
        (observer.current as unknown as IntersectionObserver)?.observe(element);
      }
    },
    // The ref callback must change with the key so React reattaches tracked elements.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [trackingIsEnabled, eventSent, viewThreshold, alwaysInView, viewTrackerKey],
  );

  return { viewTracker, resonanceEvent, alwaysInView };
};

export default (eventTrackingData?: ViewTrackerEventTrackingData): any => {
  const { isLite } = use(RequestContext);

  const { viewTracker, resonanceEvent, alwaysInView } = getComponentViewTracker(
    eventTrackingData,
    isLite,
  );

  const reverbStaticUrl = constructReverbUrl({
    eventTrackingData,
    eventType: VIEW_EVENT,
  });

  return isLite
    ? {
        [STATIC_REVERB_VIEW_TRACKING]: reverbStaticUrl,
        ...(resonanceEvent && {
          [STATIC_RESONANCE_VIEW_TRACKING]: resonanceEvent,
        }),
        ...(resonanceEvent &&
          alwaysInView && {
            [STATIC_RESONANCE_ALWAYS_IN_VIEW]: 'true',
          }),
      }
    : {
        ref: viewTracker,
      };
};
