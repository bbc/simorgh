import { ATIDataWithContexts } from '../../../../components/ATIAnalytics/types';
import { LIBRARY_VERSION } from '../..';
import {
  buildResonancePageViewModel,
  buildReverbAnalyticsModel,
} from '../../atiUrl';

export const buildPageATIParams = ({
  atiData,
  requestContext,
  serviceContext,
  isSignedIn = false,
  hashedId = null,
  isPersonalisationOn = false,
}: ATIDataWithContexts & {
  isSignedIn?: boolean;
  hashedId?: string | null;
  isPersonalisationOn?: boolean;
}) => {
  const { isUK, platform, statsDestination, destinationSiteId } =
    requestContext;
  const {
    atiAnalyticsAppName,
    atiAnalyticsProducerId,
    atiAnalyticsProducerName,
    lang,
    service,
  } = serviceContext;
  const {
    articleFreshness,
    campaigns,
    categoryName,
    contentId,
    contentType,
    language,
    ldpThingIds,
    ldpThingLabels,
    nationsProducer,
    pageIdentifier,
    pageTitle,
    producerId,
    timePublished,
    timeUpdated,
    ampExperimentName,
    experimentName,
    experimentVariant,
  } = atiData;

  return {
    ...(articleFreshness && { articleFreshness }),
    appName: atiAnalyticsAppName,
    campaigns,
    categoryName,
    contentId,
    contentType,
    isUK,
    language: language || lang,
    ldpThingIds,
    ldpThingLabels,
    libraryVersion: LIBRARY_VERSION,
    nationsProducer,
    pageIdentifier,
    pageTitle,
    platform,
    producerId: producerId || atiAnalyticsProducerId,
    producerName: atiAnalyticsProducerName,
    service,
    statsDestination,
    destinationSiteId,
    timePublished,
    timeUpdated,
    isSignedIn,
    hashedId,
    isPersonalisationOn,
    ...(ampExperimentName && { ampExperimentName }),
    ...(experimentName && { experimentName }),
    ...(experimentVariant && { experimentVariant }),
  };
};

type BuildPageParamsArgs = ATIDataWithContexts & {
  isSignedIn?: boolean;
  hashedId?: string | null;
  isPersonalisationOn?: boolean;
};

const buildPageReverbParams = ({
  atiData,
  requestContext,
  serviceContext,
  isSignedIn,
  hashedId,
  isPersonalisationOn,
}: BuildPageParamsArgs) =>
  buildReverbAnalyticsModel(
    buildPageATIParams({
      atiData,
      requestContext,
      serviceContext,
      isSignedIn,
      hashedId,
      isPersonalisationOn,
    }),
  );

const buildPageResonanceParams = ({
  atiData,
  requestContext,
  serviceContext,
  isSignedIn,
  hashedId,
}: BuildPageParamsArgs) =>
  buildResonancePageViewModel(
    buildPageATIParams({
      atiData,
      requestContext,
      serviceContext,
      isSignedIn,
      hashedId,
    }),
  );

export const buildAnalyticsParams = ({
  atiData,
  requestContext,
  serviceContext,
  isSignedIn,
  hashedId,
  isPersonalisationOn,
}: BuildPageParamsArgs) => {
  const { resonanceEnabled } = serviceContext;
  const { platform } = requestContext;

  const sendResonanceEvents =
    resonanceEnabled && (platform === 'canonical' || platform === 'app');

  return {
    reverbParams: buildPageReverbParams({
      atiData,
      requestContext,
      serviceContext,
      isSignedIn,
      hashedId,
      isPersonalisationOn,
    }),
    resonanceParams: sendResonanceEvents
      ? buildPageResonanceParams({
          atiData,
          requestContext,
          serviceContext,
          isSignedIn,
          hashedId,
        })
      : null,
  };
};
