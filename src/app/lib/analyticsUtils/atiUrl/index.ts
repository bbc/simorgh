import {
  ACTIVATION_EVENT,
  ACTIVATION_EVENT_INTERACTION_TYPE,
  ACTIVATION_EVENT_SERVE_ACTION,
  ACTIVATION_EVENT_SPEC_ID,
  ACTIVATION_EVENT_SPEC_VERSION,
  CLICK_EVENT,
  VIEW_EVENT,
  VIEWABILITY_CLICK_EVENT,
} from '#app/lib/analyticsUtils/analytics.const';
import { getEnvConfig } from '#app/lib/utilities/getEnvConfig';
import { Platforms } from '#app/models/types/global';
import {
  ATIEventTrackingProps,
  ATIPageTrackingProps,
  ReverbBeaconConfig,
  ResonanceBeaconConfig,
} from '#app/components/ATIAnalytics/types';
import {
  getAppType,
  getHref,
  getReferrer,
  isLocServeCookieSet,
  onOnionTld,
  sanitise,
} from '..';

/*
 * For AMP pages, certain browser and device values are determined
 * https://github.com/ampproject/amphtml/blob/master/spec/amp-var-substitutions.md#device-and-browser
 */

const RESONANCE_MODE = { LIVE: 'live', TEST: 'test' } as const;

// Resonance expects dates as ISO strings without milliseconds, e.g. 2026-02-01T22:41:57Z
const toResonanceDate = (date?: string | null) => {
  if (!date) return undefined;

  const parsed = new Date(date);

  return Number.isNaN(parsed.getTime())
    ? undefined
    : parsed.toISOString().replace(/\.\d{3}Z$/, 'Z');
};

export const buildResonancePageViewModel = ({
  appName,
  contentId,
  contentType,
  destinationSiteId,
  hashedId,
  language,
  ldpThingIds,
  ldpThingLabels,
  pageIdentifier,
  platform,
  producerName,
  statsDestination,
  timePublished,
  timeUpdated,
}: ATIPageTrackingProps): ResonanceBeaconConfig => {
  const env = getEnvConfig().SIMORGH_APP_ENV;
  const referrer = getReferrer(platform);
  const publicationDate = toResonanceDate(timePublished);
  const pubUpdateDate = toResonanceDate(timeUpdated);

  return {
    resonanceProperties: {
      mode: env === 'live' ? RESONANCE_MODE.LIVE : RESONANCE_MODE.TEST,
    },
    baseProperties: {
      app: {
        name: platform === 'app' ? `${appName}-app` : appName,
        type: getAppType(platform),
      },
      destination: statsDestination,
      hashedUserId: hashedId ?? undefined,
      pageName: pageIdentifier,
      producer: producerName,
      siteId: destinationSiteId,
    },
    pageviewProperties: {
      contentId,
      contentType,
      language,
      ...(referrer && { referrerUrl: referrer }),
      ...(publicationDate && { publicationDate }),
      ...(pubUpdateDate && { pubUpdateDate }),
      ...(ldpThingLabels && { ldpTags: ldpThingLabels }),
      ...(ldpThingIds && { ldpIds: ldpThingIds }),
    },
  } as ResonanceBeaconConfig;
};

export const buildReverbAnalyticsModel = ({
  articleFreshness,
  appName,
  campaigns,
  categoryName,
  contentId,
  contentType,
  language,
  ldpThingIds,
  ldpThingLabels,
  libraryVersion,
  pageIdentifier,
  pageTitle,
  platform,
  producerName,
  nationsProducer,
  statsDestination,
  timePublished,
  timeUpdated,
  experimentName,
  experimentVariant,
  isSignedIn = false,
  hashedId = null,
  isPersonalisationOn = false,
}: ATIPageTrackingProps): ReverbBeaconConfig => {
  const href = getHref(platform);
  const referrer = getReferrer(platform);

  const aggregatedCampaigns = (Array.isArray(campaigns) ? campaigns : [])
    .map(({ campaignName }) => campaignName)
    .join('~');

  const eventDetails = {
    eventName: 'pageView' as ReverbBeaconConfig['eventDetails']['eventName'],
  };

  const reverbVariables = {
    params: {
      env: getEnvConfig().SIMORGH_APP_ENV,
      page: {
        contentId,
        contentType,
        destination: statsDestination,
        name: pageIdentifier,
        producer: producerName,
        additionalProperties: {
          ...(articleFreshness && {
            experience_presentation: articleFreshness,
          }),
          app_name: platform === 'app' ? `${appName}-app` : appName,
          app_type: getAppType(platform),
          content_language: language,
          product_platform: onOnionTld() ? 'tor-bbc' : null,
          referrer_url: referrer,
          x5: href && (platform === 'amp' ? href : encodeURIComponent(href)),
          x8: libraryVersion,
          x9: sanitise(pageTitle),
          x10: nationsProducer && nationsProducer,
          x11: timePublished,
          x12: timeUpdated,
          x13: ldpThingLabels,
          x14: ldpThingIds,
          x16: aggregatedCampaigns,
          x17: categoryName,
          x18: isLocServeCookieSet(),
          ...(experimentVariant &&
            experimentName && {
              mv_test: experimentName,
              mv_creation: experimentVariant,
            }),
        },
      },
      user: {
        isSignedIn,
        hashedId,
        isPersonalisationOn,
      },
    },
    eventDetails,
  };

  return reverbVariables;
};

export const buildReverbEventModel = ({
  pageIdentifier,
  producerName,
  statsDestination,
  componentName,
  campaignID,
  type,
  advertiserID,
  url,
  experimentName,
  experimentVariant,
  additionalExperimentAttributions = [],
  itemTracker = {},
  groupTracker = {},
  eventGroupingName,
  isSignedIn = false,
  hashedId = null,
  isPersonalisationOn = false,
}: ATIEventTrackingProps): ReverbBeaconConfig => {
  const {
    type: itemType,
    text,
    position,
    duration,
    label,
    mediaType,
    resourceId: itemResourceId,
  } = itemTracker;

  const {
    name,
    itemCount,
    resourceId: groupResourceId,
    position: groupPosition,
    link,
  } = groupTracker;
  const experimentIds = [
    ...(experimentVariant
      ? [`optimizely.${experimentName}.${experimentVariant}`]
      : []),
    ...additionalExperimentAttributions
      .filter(
        ({ experimentVariant: attributionVariant }) =>
          attributionVariant && attributionVariant !== 'off',
      )
      .map(
        ({
          experimentName: attributionName,
          experimentVariant: attributionVariant,
        }) => `optimizely.${attributionName}.${attributionVariant}`,
      ),
  ];

  return {
    params: {
      page: {
        destination: statsDestination,
        name: pageIdentifier,
        producer: producerName,
        additionalProperties: {
          type: 'AT',
        },
      },
      user: {
        isSignedIn,
        hashedId,
        isPersonalisationOn,
      },
    },
    eventDetails: {
      eventName: type === VIEW_EVENT ? 'sectionView' : 'sectionClick',
      eventPublisher: 'viewability',
      item: {
        name: componentName,
        ...(advertiserID && { attribution: advertiserID }),
        ...(url && { link: url }),
        ...(itemType && { type: itemType }),
        ...(text && { text }),
        ...(position && { position }),
        ...(duration && { duration }),
        ...(mediaType && { media_type: mediaType }),
        ...(label && { label }),
        ...(itemResourceId && { resource_id: itemResourceId }),
      },
      group: {
        name: name || campaignID,
        type: componentName,
        ...(link && { link }),
        ...(itemCount && { item_count: itemCount }),
        ...(groupResourceId && { resource_id: groupResourceId }),
        ...(groupPosition && { position: groupPosition }),
      },
      event: {
        category: 'viewability',
        action: type === CLICK_EVENT ? VIEWABILITY_CLICK_EVENT : VIEW_EVENT,
        ...(eventGroupingName && { grouping: eventGroupingName }),
      },
      isClick: type === CLICK_EVENT,
      ...(experimentIds.length > 0 && {
        experience: {
          engine_type: ['experimentation'],
          engine_id: experimentIds,
        },
      }),
    },
  };
};

type ActivationEventProps = {
  pageIdentifier?: string;
  platform?: Platforms;
  appName?: string;
  producerName?: string;
  statsDestination?: string;
  experimentName: string;
  experimentVariant: string;
  isSignedIn?: boolean;
  hashedId?: string | null;
  isPersonalisationOn?: boolean;
};

/**
 * Builds the standalone Piano/Reverb "activation" beacon fired when a user is
 * activated into an Optimizely experiment, decoupled from any view/click event.
 * Follows the "Activation (v1.0.1) on Web" event-catalogue spec (viewability model),
 * spec ID ACTIVATION_EVENT_SPEC_ID - see https://broxy.tools.bbc.co.uk/bbc-event-catalogue/xbbc/viewability-events/specs/experiment/activation-web/1.0.1/
 */
export const buildActivationEventModel = ({
  pageIdentifier,
  platform,
  appName,
  producerName,
  statsDestination,
  experimentName,
  experimentVariant,
  isSignedIn = false,
  hashedId = null,
  isPersonalisationOn = false,
}: ActivationEventProps): ReverbBeaconConfig => ({
  params: {
    page: {
      destination: statsDestination,
      name: pageIdentifier,
      producer: producerName,
      additionalProperties: {
        type: 'AT',
        app_name: platform === 'app' ? `${appName}-app` : appName,
        app_type: getAppType(platform),
      },
    },
    user: {
      isSignedIn,
      hashedId,
      isPersonalisationOn,
    },
  },
  eventDetails: {
    eventName: ACTIVATION_EVENT,
    eventPublisher: 'viewability',
    event: {
      category: 'viewability',
      action: ACTIVATION_EVENT_SERVE_ACTION,
      // Identifies this 'serve' event as an activation event, pending a dedicated event_action value in the spec
      interaction_type: ACTIVATION_EVENT_INTERACTION_TYPE,
      spec_id: ACTIVATION_EVENT_SPEC_ID,
      spec_version: ACTIVATION_EVENT_SPEC_VERSION,
    },
    group: {
      type: 'experiment',
      name: 'optimizely',
    },
    experience: {
      engine_id: [`optimizely.${experimentName}.${experimentVariant}`],
    },
  },
});

type ErrorEventProps = {
  pageIdentifier?: string;
  producerName?: string;
  statsDestination?: string;
  feature: string;
  errorName: string;
  errorKey?: string;
  errorMessage?: string;
  statusCode?: number;
  isSignedIn?: boolean;
  hashedId?: string | null;
  isPersonalisationOn?: boolean;
};

/**
 * Builds a standalone Piano/Reverb "error" beacon reported when a client-side
 * feature (e.g. UAS) fails. `feature` identifies the system and `errorName` the
 * operation that failed; the optional service message/status add
 * diagnostics without carrying PII or tokens.
 */
export const buildErrorEventModel = ({
  pageIdentifier,
  producerName,
  statsDestination,
  feature,
  errorName,
  errorKey,
  errorMessage,
  statusCode,
  isSignedIn = false,
  hashedId = null,
  isPersonalisationOn = false,
}: ErrorEventProps): ReverbBeaconConfig => ({
  params: {
    page: {
      destination: statsDestination,
      name: pageIdentifier,
      producer: producerName,
      additionalProperties: {
        type: 'AT',
      },
    },
    user: {
      isSignedIn,
      hashedId,
      isPersonalisationOn,
    },
  },
  eventDetails: {
    eventName: 'error',
    eventPublisher: 'viewability',
    event: {
      category: 'error',
    },
    error: {
      engine: feature,
      name: errorName,
      ...(errorMessage && { message: errorMessage }),
      ...(statusCode && { code: String(statusCode) }),
      ...(errorKey && { type: errorKey }),
    },
  },
});
