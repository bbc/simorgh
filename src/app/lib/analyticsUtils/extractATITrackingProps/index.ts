import { use } from 'react';

import { EventTrackingContext } from '#app/contexts/EventTrackingContext';
import {
  ExperimentContext,
  getExperimentAttribution,
} from '#app/contexts/ExperimentContext';
import { EventTrackingData, EventTrackingProps } from '../types';

export default ({
  eventTrackingData,
  eventType,
  eventTrackingContextFromHook,
  experimentContextFromHook,
}: EventTrackingProps): EventTrackingData => {
  const eventTrackingContext =
    eventTrackingContextFromHook || use(EventTrackingContext);
  const experimentContext =
    experimentContextFromHook !== undefined || eventTrackingContextFromHook
      ? (experimentContextFromHook ?? null)
      : use(ExperimentContext);

  const {
    componentName = '',
    url,
    advertiserID,
    format,
    detailedPlacement,
    preventNavigation,
    optimizelyComponentName,
    additionalExperimentAttributions,
    itemTracker,
    groupTracker,
    viewThreshold,
    alwaysInView,
  } = eventTrackingData || {};

  const { experimentName, experimentVariant, sendOptimizelyEvents } =
    getExperimentAttribution(experimentContext, {
      experimentName: eventTrackingData?.experimentName,
      experimentVariant: eventTrackingData?.experimentVariant,
      sendOptimizelyEvents: eventTrackingData?.sendOptimizelyEvents,
    });

  const {
    pageIdentifier,
    platform,
    producerId,
    statsDestination,
    producerName,
    isSignedIn,
    hashedId,
    isPersonalisationOn,
  } = eventTrackingContext;

  const campaignID =
    eventTrackingData?.campaignID || eventTrackingContext?.campaignID;

  return {
    pageIdentifier,
    producerId,
    platform,
    statsDestination,
    componentName,
    campaignID,
    format,
    type: eventType,
    advertiserID,
    url,
    detailedPlacement,
    producerName,
    preventNavigation,
    sendOptimizelyEvents,
    optimizelyComponentName,
    experimentName,
    experimentVariant,
    ...(additionalExperimentAttributions && {
      additionalExperimentAttributions,
    }),
    itemTracker,
    groupTracker,
    viewThreshold,
    alwaysInView,
    isSignedIn,
    hashedId,
    isPersonalisationOn,
  };
};
