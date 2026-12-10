import { createContext, PropsWithChildren, use, useMemo } from 'react';

import { AccountContext } from '#contexts/AccountContext';
import { setActivationTrackingData } from '#app/lib/analyticsUtils/activationTrackingData';
import { RequestContext } from '../RequestContext';
import useToggle from '../../hooks/useToggle';
import {
  ARTICLE_PAGE,
  MOST_READ_PAGE,
  MEDIA_ASSET_PAGE,
  STORY_PAGE,
  PHOTO_GALLERY_PAGE,
  CORRESPONDENT_STORY_PAGE,
  TOPIC_PAGE,
  LIVE_PAGE,
  MEDIA_ARTICLE_PAGE,
  HOME_PAGE,
  CPS_ASSET,
  STATIC_PAGE,
  UGC_PAGE,
  AV_EMBEDS,
  DOWNLOADS_PAGE,
  LIVE_RADIO_PAGE,
  TV_PAGE,
  AUDIO_PAGE,
  OFFLINE_PAGE,
  LIVE_TV_PAGE,
  MY_NEWS_PAGE,
} from '../../routes/utils/pageTypes';
import { PageTypes } from '../../models/types/global';
import { EventTrackingContextProps } from '../../models/types/eventTracking';
import { ServiceContext } from '../ServiceContext';
import { ATIData } from '../../components/ATIAnalytics/types';

export const EventTrackingContext = createContext<EventTrackingContextProps>(
  {} as EventTrackingContextProps,
);

type CampaignPageTypes = Exclude<PageTypes, 'error'>;

const getCampaignID = (pageType: CampaignPageTypes) => {
  const campaignID = {
    [OFFLINE_PAGE]: 'offline',
    [ARTICLE_PAGE]: 'article',
    [MEDIA_ARTICLE_PAGE]: 'article-sfv',
    [MOST_READ_PAGE]: 'list-datadriven-read',
    [MEDIA_ASSET_PAGE]: 'article-media-asset',
    [STORY_PAGE]: 'article-sty',
    [PHOTO_GALLERY_PAGE]: 'article-photo-gallery',
    [CORRESPONDENT_STORY_PAGE]: 'article-csp',
    [TOPIC_PAGE]: 'topic-page',
    [LIVE_PAGE]: 'live-page',
    [HOME_PAGE]: 'index-home',
    [CPS_ASSET]: '',
    [STATIC_PAGE]: 'static-page',
    [UGC_PAGE]: 'ugc-page',
    [AV_EMBEDS]: 'av-embeds',
    [DOWNLOADS_PAGE]: 'downloads',
    [LIVE_RADIO_PAGE]: 'player-live',
    [AUDIO_PAGE]: 'player-episode',
    [TV_PAGE]: 'player-episode',
    [LIVE_TV_PAGE]: 'live-tv',
    [MY_NEWS_PAGE]: 'my-news',
  }[pageType];

  if (!campaignID) {
    // eslint-disable-next-line no-console
    console.warn(
      `ATI Event Tracking Error: Could not get the page type's campaign name`,
    );
  }

  return campaignID;
};

const NO_TRACKING_PROPS = {};

type EventTrackingProviderProps = {
  atiData?: ATIData;
};

export const EventTrackingContextProvider = ({
  children,
  atiData,
}: PropsWithChildren<EventTrackingProviderProps>) => {
  const requestContext = use(RequestContext);
  const { pageType, platform, statsDestination } = requestContext;

  const serviceContext = use(ServiceContext);
  const {
    atiAnalyticsAppName,
    atiAnalyticsProducerId,
    atiAnalyticsProducerName,
  } = serviceContext;

  const { isSignedIn, hashedUserId, isPersonalisationOn } = use(AccountContext);
  const { enabled: eventTrackingIsEnabled } = useToggle('eventTracking');

  const trackingProps = useMemo(() => {
    if (eventTrackingIsEnabled && atiData) {
      const campaignID = getCampaignID(pageType as CampaignPageTypes);
      const { pageIdentifier } = atiData;

      return {
        campaignID,
        pageIdentifier,
        platform,
        appName: atiAnalyticsAppName,
        producerId: atiAnalyticsProducerId,
        producerName: atiAnalyticsProducerName,
        statsDestination,
        isSignedIn,
        hashedId: hashedUserId || null,
        isPersonalisationOn,
      };
    }
    return null;
  }, [
    atiAnalyticsAppName,
    atiAnalyticsProducerId,
    atiAnalyticsProducerName,
    atiData,
    eventTrackingIsEnabled,
    pageType,
    platform,
    statsDestination,
    isSignedIn,
    hashedUserId,
    isPersonalisationOn,
  ]);

  if (!eventTrackingIsEnabled || !atiData) {
    setActivationTrackingData({ trackingIsEnabled: false });

    return (
      <EventTrackingContext.Provider value={NO_TRACKING_PROPS}>
        {children}
      </EventTrackingContext.Provider>
    );
  }

  const hasRequiredProps =
    trackingProps &&
    [
      trackingProps.campaignID,
      trackingProps.pageIdentifier,
      trackingProps.platform,
      trackingProps.producerId,
      trackingProps.producerName,
      trackingProps.statsDestination,
    ].every(Boolean);

  // Populated synchronously (not in an effect) so it's set before any descendant's
  // effects run and potentially trigger an Optimizely decision on this same render pass.
  const activationTrackingData = {
    trackingIsEnabled: Boolean(hasRequiredProps),
    pageIdentifier: trackingProps?.pageIdentifier,
    platform: trackingProps?.platform,
    appName: trackingProps?.appName,
    producerName: trackingProps?.producerName,
    statsDestination: trackingProps?.statsDestination,
    isSignedIn: trackingProps?.isSignedIn,
    hashedId: trackingProps?.hashedId,
    isPersonalisationOn: trackingProps?.isPersonalisationOn,
  };
  setActivationTrackingData(activationTrackingData);

  return (
    <EventTrackingContext.Provider
      value={
        hasRequiredProps
          ? (trackingProps as EventTrackingContextProps)
          : NO_TRACKING_PROPS
      }
    >
      {children}
    </EventTrackingContext.Provider>
  );
};
