import SERVICES from '../services';

export default {
  _environment: 'local',
  account: {
    enabled: true,
    value: 'hindi|mundo|portuguese',
  },
  ads: {
    enabled: true,
  },
  adsNonce: {
    enabled: true,
    value: 'ng,ke,es',
  },
  articleLiteSiteLink: { enabled: true },
  articlePortraitVideo: {
    enabled: true,
  },
  comscoreAnalytics: {
    enabled: true,
  },
  continueReadingButton: {
    enabled: true,
  },
  electionBanner: {
    enabled: true,
  },
  livePageElectionBanner: {
    enabled: true,
  },
  enableFetchingToggles: {
    enabled: process?.env.FETCH_TOGGLES === 'true' || false,
    value: `(${SERVICES.join('|')})`,
  },
  eventTracking: {
    enabled: true,
  },
  googlePreferredSource: {
    enabled: false,
  },
  homePageRadioSchedule: {
    enabled: true,
  },
  include: {
    enabled: true,
  },
  livePagePolling: {
    enabled: true,
  },
  liveRadioSchedule: {
    enabled: true,
  },
  locationTopicCuration: {
    enabled: true,
  },
  midArticleOnwardJourney: {
    enabled: true,
  },
  mostRead: {
    enabled: true,
  },
  nextJsImageAdapter: {
    enabled: false,
  },
  nielsenAnalytics: {
    enabled: true,
  },
  onDemandRadioSchedule: {
    enabled: true,
  },
  preloadLeadImage: {
    enabled: true,
  },
  preroll: {
    enabled: true,
  },
  podcastPromo: {
    enabled: true,
  },
  recentAudioEpisodes: {
    enabled: true,
    value: 4,
  },
  recentPodcastEpisodes: {
    enabled: true,
    value: 8,
  },
  recentVideoEpisodes: {
    enabled: true,
    value: 4,
  },
  relaxedCsp: {
    enabled: true,
    value: 'in',
  },
  renderMarkDown: {
    enabled: true,
  },
  scriptLink: {
    enabled: true,
  },
  sportDataPolling: {
    enabled: true,
  },
  showSportDataHeader: {
    enabled: true,
  },
  stickyNavigation: {
    enabled: true,
  },
  topBarOJs: {
    enabled: true,
  },
  topicUasPersonalization: {
    enabled: true,
    value: 'hindi|mundo|portuguese',
  },
  variantCookie: {
    enabled: true,
  },
  uasPersonalization: {
    enabled: true,
    value: 'hindi|mundo|portuguese',
  },
  webVitalsMonitoring: {
    enabled: true,
  },
  relatedContentCarousel: {
    enabled: true,
  },
};
