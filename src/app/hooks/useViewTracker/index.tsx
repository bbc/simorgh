/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable import/no-unresolved */
/* eslint-disable react-hooks/rules-of-hooks */
import { use, useEffect, useState, useRef, useCallback } from 'react';
import { RequestContext } from '#app/contexts/RequestContext';
import { OptimizelyContext } from '@optimizely/react-sdk';
import { ExperimentContext } from '#app/contexts/ExperimentContext';
import {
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
  viewDurationMs = VIEWED_DURATION_MS,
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
  const experiment = use(ExperimentContext);
  // An <Experiment> activating after the view was sent re-arms the tracker,
  // so the component still sends a view attributed to the experiment.
  const attributedExperiment = experiment
    ? `${experiment.experimentName}:${experiment.experimentVariant}`
    : null;

  const observer = useRef(null);
  const timer = useRef(null);
  const [componentHasComeIntoView, setComponentHasComeIntoView] =
    useState(alwaysInView);
  const [eventSent, setEventSent] = useState(false);
  const [visibilityReset, setVisibilityReset] = useState(0);
  const { trackingIsEnabled } = useTrackingToggle(componentName);

  const { service } = use(ServiceContext);

  useEffect(() => {
    setComponentHasComeIntoView(alwaysInView);
    setEventSent(false);
  }, [viewTrackerKey, alwaysInView, attributedExperiment]);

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

        if (!alwaysInView) {
          setEventSent(true);

          (observer.current as unknown as IntersectionObserver)?.disconnect();
          observer.current = null;
        }

        timer.current = null;
      }, viewDurationMs);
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
    viewDurationMs,
    visibilityReset,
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
            requireVisibilityThreshold: viewDurationMs !== VIEWED_DURATION_MS,
            onVisibilityLoss: () => {
              if (timer.current) {
                clearTimeout(timer.current);
                timer.current = null;
                setVisibilityReset(value => value + 1);
              }
            },
            componentViewStateSetter: setComponentHasComeIntoView,
          });
        }
        (observer.current as unknown as IntersectionObserver)?.observe(element);
      }
    },
    // The ref callback must change with the key so React reattaches tracked elements.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      trackingIsEnabled,
      eventSent,
      viewThreshold,
      alwaysInView,
      viewTrackerKey,
      attributedExperiment,
      viewDurationMs,
    ],
  );

  return viewTracker;
};

export default (
  eventTrackingData?: ViewTrackerEventTrackingData,
  viewDurationMs = VIEWED_DURATION_MS,
): any => {
  const { isLite } = use(RequestContext);
  const { trackingIsEnabled } = useTrackingToggle(
    eventTrackingData?.componentName,
  );

  const viewTracker = getComponentViewTracker(
    eventTrackingData,
    viewDurationMs,
  );

  const reverbStaticUrl = constructReverbUrl({
    eventTrackingData,
    eventType: VIEW_EVENT,
  });

  if (isLite && !trackingIsEnabled) return {};

  return isLite
    ? {
        [STATIC_REVERB_VIEW_TRACKING]: reverbStaticUrl,
        ...(viewDurationMs !== VIEWED_DURATION_MS && {
          'data-static-reverb-view-duration': viewDurationMs,
        }),
      }
    : {
        ref: viewTracker,
      };
};
