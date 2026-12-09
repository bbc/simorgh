import { use } from 'react';
import { EventTrackingContext } from '#app/contexts/EventTrackingContext';
import { EventTrackingData, EventTrackingProps } from '../types';

export default ({
  eventTrackingData,
  eventType,
  eventTrackingContextFromHook,
}: EventTrackingProps): EventTrackingData => {
  const eventTrackingContext =
    eventTrackingContextFromHook || use(EventTrackingContext);

  const {
    componentName = '',
    url,
    advertiserID,
    format,
    detailedPlacement,
    preventNavigation,
    sendOptimizelyEvents,
    optimizelyComponentName,
    optimizelyViewEventName,
    optimizelyClickEventName,
    experimentName,
    experimentVariant,
    additionalExperimentAttributions,
    itemTracker,
    groupTracker,
    viewThreshold,
    alwaysInView,
  } = eventTrackingData || {};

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
    optimizelyViewEventName,
    optimizelyClickEventName,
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
