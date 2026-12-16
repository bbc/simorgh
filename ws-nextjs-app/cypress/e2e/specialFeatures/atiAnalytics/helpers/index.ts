import envs, { EnvironmentConfigType } from '../../../../support/config/envs';

export { getExpectedAtiDestination } from '#app/components/ATIAnalytics/helpers/getExpectedAtiDestination';

export const getATIParamsFromURL = (atiAnalyticsURL: string) => {
  const url = new URL(atiAnalyticsURL);

  return Object.fromEntries(new URLSearchParams(url.search));
};

export const ATI_PAGE_VIEW = 'ati-page-view';

export const ATI_PAGE_VIEW_REVERB = 'ati-page-view-reverb';

export const RESONANCE_PAGE_VIEW = 'resonance-page-view';

export const RESONANCE_EVENTS = 'resonance-events';

const SCROLLABLE_NAVIGATION = 'scrollable-navigation';
const DROPDOWN_NAVIGATION = 'dropdown-navigation';
const TOP_STORIES = 'top-stories';
const FEATURES = 'features';
const MOST_READ = 'most-read';
const RADIO_SCHEDULE = 'radio-schedule';
const MESSAGE_BANNER = 'message-banner';
const RELATED_CONTENT = 'related-content';
const RELATED_TOPICS = 'topics';
const PODCAST_PROMO = 'promo-podcast';
const LITE_SITE_SUMMARY = 'lite-site-summary';
const LITE_SITE_SWITCH_TO_CANONICAL = 'switch-to-canonical';
const ARTICLE_LITE_SITE_LINK = 'article-lite-site-link';
const RECENT_AUDIO_EPISODES = 'episodes-audio';
const PODCAST_LINKS = 'third-party';
const LATEST_MEDIA = 'latest';
const RECOMMENDATIONS = 'midarticle-mostread';
const ARTICLE_LINKS_BLOCK = 'edoj';
const BILLBOARD = 'billboard';
const SOCIAL_EMBED = 'social-consent-banner';
const LIVE_MEDIA = 'live-header-media';
const SHARE = 'asset:';
const PORTRAIT_VIDEO_CAROUSEL = 'portrait-video-carousel';
const PORTRAIT_VIDEO_MODAL = 'portrait-video-modal';
const TOP_BAR_OJ = 'top-bar-oj';
const CONTINUE_READING_BUTTON = 'continue-reading-button';
const STREAM = 'stream';

export const COMPONENTS = {
  ARTICLE_LITE_SITE_LINK,
  BILLBOARD,
  DROPDOWN_NAVIGATION,
  FEATURES,
  LATEST_MEDIA,
  LITE_SITE_SUMMARY,
  LITE_SITE_SWITCH_TO_CANONICAL,
  LIVE_MEDIA,
  MESSAGE_BANNER,
  MOST_READ,
  PODCAST_LINKS,
  PODCAST_PROMO,
  RADIO_SCHEDULE,
  RECENT_AUDIO_EPISODES,
  RECOMMENDATIONS,
  RELATED_CONTENT,
  RELATED_TOPICS,
  SCROLLABLE_NAVIGATION,
  ARTICLE_LINKS_BLOCK,
  SHARE,
  SOCIAL_EMBED,
  TOP_STORIES,
  PORTRAIT_VIDEO_CAROUSEL,
  PORTRAIT_VIDEO_MODAL,
  TOP_BAR_OJ,
  CONTINUE_READING_BUTTON,
  STREAM,
};

export type ResonanceEventAction = 'view' | 'select';

/* eslint-disable camelcase */
type ResonanceEvent = {
  event?: {
    action?: ResonanceEventAction;
    grouping?: string;
    subcategory?: string;
  };
  event_name?: string;
  page_name?: string;
  site_id?: number;
};

type ResonanceRequestBody = {
  bag_metadata?: {
    event_category?: string;
  };
  events?: ResonanceEvent[];
};
/* eslint-enable camelcase */

export const parseResonanceRequestBody = (
  body: unknown,
): ResonanceRequestBody => {
  if (typeof body === 'string') {
    try {
      const parsedBody: unknown = JSON.parse(body);

      return parsedBody && typeof parsedBody === 'object'
        ? (parsedBody as ResonanceRequestBody)
        : {};
    } catch {
      return {};
    }
  }

  return body && typeof body === 'object' ? (body as ResonanceRequestBody) : {};
};

export const findResonancePageViewEvent = (body: unknown) =>
  parseResonanceRequestBody(body).events?.find(
    event => event.event_name === 'page.display',
  );

export const interceptResonancePageViewBeacons = () => {
  const receivedRequests: {
    category?: string;
    eventNames: (string | undefined)[];
  }[] = [];
  const resonanceBagBaseUrl = new URL(
    (envs as EnvironmentConfigType).resonanceBagUrl,
  ).origin;
  const resonanceBagEventUrlPattern = new RegExp(
    `${resonanceBagBaseUrl}/v[0-9]+/event`,
  );

  cy.on('fail', error => {
    throw Object.assign(error, {
      message: `${error.message}\nResonance requests received (category/event names): ${JSON.stringify(receivedRequests)}`,
    });
  });

  cy.intercept('POST', resonanceBagEventUrlPattern, request => {
    const body = parseResonanceRequestBody(request.body);

    receivedRequests.push({
      category: body.bag_metadata?.event_category,
      eventNames: (body.events ?? []).map(event => event.event_name),
    });

    if (findResonancePageViewEvent(body)) {
      request.alias = RESONANCE_PAGE_VIEW;
    }

    request.reply({ statusCode: 200 });
  }).as(RESONANCE_EVENTS);
};

export const interceptResonanceAnalyticsBeacons = ({
  component,
  action: expectedAction,
}: {
  component: string;
  action: ResonanceEventAction;
}) => {
  const resonanceBagBaseUrl = new URL(
    (envs as EnvironmentConfigType).resonanceBagUrl,
  ).origin;
  const resonanceBagEventUrlPattern = new RegExp(
    `${resonanceBagBaseUrl}/v[0-9]+/event`,
  );

  cy.intercept('POST', resonanceBagEventUrlPattern, request => {
    const { events = [] } = parseResonanceRequestBody(request.body);
    const hasExpectedEvent = events.some(
      ({ event }) =>
        event?.subcategory === component && event?.action === expectedAction,
    );

    if (hasExpectedEvent) {
      request.alias = `${component}-resonance-${expectedAction}`;
    }

    request.reply({ statusCode: 200 });
  });
};

export const interceptATIAnalyticsBeacons = () => {
  const atiUrl = new URL((envs as EnvironmentConfigType).atiUrl).origin;
  const reverbAtiUrl = new URL((envs as EnvironmentConfigType).reverbAtiUrl)
    .origin;

  const viewabilityHosts = Array.from(new Set([reverbAtiUrl, atiUrl]));

  viewabilityHosts.forEach(collectionDomains => {
    Object.values(COMPONENTS).forEach(component => {
      cy.intercept('GET', `${collectionDomains}/**`, request => {
        const { query } = request;
        const viewabilityModelString = query.events as string;
        if (viewabilityModelString) {
          const isViewEvent = viewabilityModelString.includes(
            `"event":{"category":"viewability","action":"view"}`,
          );
          const isClickEvent = viewabilityModelString.includes(
            `"event":{"category":"viewability","action":"select"}`,
          );

          const containsExpectedComponent = viewabilityModelString.includes(
            `"name":"${component}`,
          );

          if (isViewEvent && containsExpectedComponent) {
            request.alias = `${component}-viewability-view`;
            request.reply({ statusCode: 200 });
          }
          if (isClickEvent && containsExpectedComponent) {
            request.alias = `${component}-viewability-click`;
            request.reply({ statusCode: 200 });
          }
        }
      });
    });
  });

  // NOT REVERB - Page View (only fires once per page visit)
  cy.intercept(
    {
      url: `${atiUrl}/*`,
      query: {
        x8: '[simorgh]',
      },
    },
    request => {
      request.reply({ statusCode: 200 });
    },
  ).as(`${ATI_PAGE_VIEW}`);

  // REVERB - Page View (only fires once per page visit)
  cy.intercept(
    {
      url: `${reverbAtiUrl}/*`,
      query: {
        x8: 'simorgh',
      },
    },
    request => {
      request.reply({ statusCode: 200 });
    },
  ).as(`${ATI_PAGE_VIEW_REVERB}`);
};
