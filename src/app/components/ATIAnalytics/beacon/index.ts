import sendBeacon from '../../../lib/analyticsUtils/sendBeacon';
import { buildReverbEventModel } from '../../../lib/analyticsUtils/atiUrl';
import { ATIEventTrackingProps } from '../types';

export const sendEventBeacon = async ({
  campaignID,
  componentName,
  format,
  pageIdentifier,
  producerName,
  statsDestination,
  type,
  advertiserID,
  url,
  experimentName,
  experimentVariant,
  additionalExperimentAttributions,
  itemTracker,
  groupTracker,
  eventGroupingName,
  isSignedIn,
  hashedId,
  isPersonalisationOn,
}: ATIEventTrackingProps) => {
  const reverbParams = buildReverbEventModel({
    pageIdentifier,
    producerName,
    statsDestination,
    componentName,
    campaignID,
    format,
    type,
    advertiserID,
    url,
    experimentName,
    experimentVariant,
    additionalExperimentAttributions,
    itemTracker,
    groupTracker,
    eventGroupingName,
    isSignedIn,
    hashedId,
    isPersonalisationOn,
  });

  await sendBeacon(reverbParams);
};

export default sendEventBeacon;
