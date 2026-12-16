import { ReverbClient } from '#app/models/types/eventTracking';
import {
  ReverbBeaconConfig,
  ResonanceBeaconConfig,
  ReverbEventDetails,
} from '#app/components/ATIAnalytics/types';
import initialiseResonance from '#app/components/ATIAnalytics/resonance/initialiseResonance';
import onClient from '../../utilities/onClient';
import nodeLogger from '../../logger.node';
import { ATI_LOGGING_ERROR } from '../../logger.const';

const logger = nodeLogger(__filename);

const reverbPageViews = async ({
  reverbInstance,
}: {
  reverbInstance: ReverbClient;
}) => {
  return reverbInstance.viewEvent();
};

type ReverbComponentTrackingProps = {
  reverbInstance: ReverbClient;
  eventDetails: ReverbEventDetails;
};

const reverbComponentTracking = async ({
  reverbInstance,
  eventDetails,
}: ReverbComponentTrackingProps) => {
  const {
    actionName = '',
    anchorElement,
    background,
    container,
    error,
    experience,
    event,
    eventPublisher,
    group,
    isClick,
    item,
    originalEvent,
    type,
  } = eventDetails;

  const pageProperties =
    window.bbcpage &&
    'getAdditionalProperties' in window.bbcpage &&
    typeof window.bbcpage.getAdditionalProperties === 'function'
      ? await window.bbcpage.getAdditionalProperties()
      : undefined;
  const presentation = pageProperties?.experience_presentation;

  const actionAdditionalLabels = {
    event,
    group,
    item,
    experience: presentation ? { ...experience, presentation } : experience,
    ...(error && { error }),
    ...(type && { type }),
    ...(background !== undefined && { background }),
    ...(container && { container }),
  };

  return reverbInstance.userActionEvent(
    eventPublisher,
    actionName,
    actionAdditionalLabels,
    anchorElement,
    originalEvent,
    isClick,
  );
};

const reverbHandlers = {
  pageView: reverbPageViews,
  sectionView: reverbComponentTracking,
  sectionClick: reverbComponentTracking,
  activation: reverbComponentTracking,
  error: reverbComponentTracking,
};

const callReverb = async (eventDetails: ReverbEventDetails) => {
  const { eventName } = eventDetails;

  // eslint-disable-next-line no-underscore-dangle
  return window.__reverb.__reverbLoadedPromise.then(
    async reverb => {
      if (!reverb.isReady()) await reverb.initialise();

      await reverbHandlers[eventName]({
        reverbInstance: reverb,
        eventDetails,
      });
    },
    () => {
      logger.error(ATI_LOGGING_ERROR, {
        error: 'Failed to load reverb. No event sent',
      });
    },
  );
};

const sendBeacon = async (
  reverbBeaconConfig: ReverbBeaconConfig,
  resonanceBeaconConfig?: ResonanceBeaconConfig | null,
) => {
  if (onClient()) {
    try {
      const { eventDetails } = reverbBeaconConfig;

      await callReverb(eventDetails);
    } catch (error) {
      logger.error(ATI_LOGGING_ERROR, {
        error,
      });
    }

    if (resonanceBeaconConfig) {
      try {
        await initialiseResonance(resonanceBeaconConfig);
      } catch (error) {
        logger.error(ATI_LOGGING_ERROR, { error });
      }
    }
  }
};

export default sendBeacon;
