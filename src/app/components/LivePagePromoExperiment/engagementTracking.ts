import Cookie from 'js-cookie';

import { CKNS_MVT_COOKIE_NAME } from '#app/lib/utilities/getOrCreateCknsMvtCookie';
import {
  ARTICLE_PAGE,
  CORRESPONDENT_STORY_PAGE,
  LIVE_PAGE,
  MEDIA_ARTICLE_PAGE,
  PHOTO_GALLERY_PAGE,
  STORY_PAGE,
} from '#app/routes/utils/pageTypes';
import nodeLogger from '#lib/logger.node';
import onClient from '#lib/utilities/onClient';
import { LIVE_PAGE_LANDING_EVENT_NAME } from './config';

export const CONTENT_PAGES_EVENT_NAME = 'content-pages-2-plus';
export const RETURN_VISIT_EVENT_NAME = 'return-visit-within-7-days';

const logger = nodeLogger(__filename);
const STORAGE_KEY = 'contextual_live_promo_homepage_engagement';
const VISIT_TIMEOUT_MS = 30 * 60 * 1000;
const RETURN_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;
const CONTENT_PAGE_THRESHOLD = 2;

const CONTENT_PAGE_TYPES: string[] = [
  ARTICLE_PAGE,
  STORY_PAGE,
  CORRESPONDENT_STORY_PAGE,
  PHOTO_GALLERY_PAGE,
  MEDIA_ARTICLE_PAGE,
  LIVE_PAGE,
];

type EngagementState = {
  userId: string;
  activationTime: number;
  lastActivity: number;
  lastUrl: string;
  contentPageCount: number;
  activationVisit: boolean;
  returnSent: boolean;
  landingSent?: boolean;
};

const isEngagementState = (value: unknown): value is EngagementState => {
  if (!value || typeof value !== 'object') return false;
  const state = value as Partial<EngagementState>;
  return (
    typeof state.userId === 'string' &&
    typeof state.activationTime === 'number' &&
    Number.isFinite(state.activationTime) &&
    typeof state.lastActivity === 'number' &&
    Number.isFinite(state.lastActivity) &&
    typeof state.lastUrl === 'string' &&
    typeof state.contentPageCount === 'number' &&
    Number.isInteger(state.contentPageCount) &&
    state.contentPageCount >= 0 &&
    typeof state.activationVisit === 'boolean' &&
    typeof state.returnSent === 'boolean' &&
    (state.landingSent === undefined || typeof state.landingSent === 'boolean')
  );
};

type Props = {
  userId: string;
  pageType?: string;
  url: string;
  now: number;
  statusCode: number | null;
};

const readEngagementState = () => {
  const storedValue = window.localStorage.getItem(STORAGE_KEY);
  const state: unknown = storedValue ? JSON.parse(storedValue) : null;
  if (state !== null && !isEngagementState(state)) {
    throw new Error('Invalid live promo engagement state');
  }
  return state;
};

const getVisitStatus = (state: EngagementState | null, now: number) => {
  if (state && now < state.lastActivity) {
    throw new Error('Live promo engagement clock moved backwards');
  }

  const newVisit = state ? now - state.lastActivity > VISIT_TIMEOUT_MS : false;
  const activationTime = state?.activationTime ?? now;
  return {
    activationTime,
    activationVisit: state ? state.activationVisit && !newVisit : true,
    returnEvent: Boolean(
      newVisit &&
        !state?.returnSent &&
        now - activationTime <= RETURN_WINDOW_MS,
    ),
  };
};

const getContentPageProgress = ({
  state,
  activationVisit,
  pageType,
  url,
}: {
  state: EngagementState | null;
  activationVisit: boolean;
  pageType?: string;
  url: string;
}) => {
  const previousCount = state?.contentPageCount ?? 0;
  const isNewContentPage =
    activationVisit &&
    CONTENT_PAGE_TYPES.includes(pageType ?? '') &&
    state?.lastUrl !== url;
  const contentPageCount = isNewContentPage
    ? Math.min(previousCount + 1, CONTENT_PAGE_THRESHOLD)
    : previousCount;

  return {
    lastUrl: isNewContentPage ? url : (state?.lastUrl ?? ''),
    contentPageCount,
    contentPagesEvent:
      previousCount < CONTENT_PAGE_THRESHOLD &&
      contentPageCount === CONTENT_PAGE_THRESHOLD,
  };
};

export const hasEnrolled = () => {
  if (!onClient()) return false;
  const userId = Cookie.get(CKNS_MVT_COOKIE_NAME);
  if (!userId) return false;

  try {
    return readEngagementState()?.userId === userId;
  } catch (error) {
    logger.error('live_promo_engagement_storage_error', { error });
    return false;
  }
};

export const isWithinActivationVisit = ({
  userId,
  now,
}: Pick<Props, 'userId' | 'now'>) => {
  try {
    const state = readEngagementState();
    return Boolean(
      state &&
        state.userId === userId &&
        state.activationVisit &&
        now >= state.lastActivity &&
        now - state.lastActivity <= VISIT_TIMEOUT_MS,
    );
  } catch (error) {
    logger.error('live_promo_engagement_storage_error', { error });
    return false;
  }
};

export const getReturnVisitEvents = ({
  userId,
  now,
  pageType,
  url,
}: Pick<Props, 'userId' | 'now' | 'pageType' | 'url'>) => {
  try {
    const state = readEngagementState();
    if (!state || state.userId !== userId) return [];
    const { activationVisit, returnEvent } = getVisitStatus(state, now);
    const { lastUrl, contentPageCount, contentPagesEvent } =
      getContentPageProgress({ state, activationVisit, pageType, url });

    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        ...state,
        lastActivity: now,
        lastUrl,
        contentPageCount,
        activationVisit,
        returnSent: state.returnSent || returnEvent,
      }),
    );

    return [
      ...(returnEvent ? [RETURN_VISIT_EVENT_NAME] : []),
      ...(contentPagesEvent ? [CONTENT_PAGES_EVENT_NAME] : []),
    ];
  } catch (error) {
    logger.error('live_promo_engagement_storage_error', { error });
    return [];
  }
};

const getEngagementEvents = ({
  userId,
  pageType,
  url,
  now,
  statusCode,
}: Props) => {
  try {
    const storedState = readEngagementState();
    const existingState =
      storedState && storedState.userId === userId ? storedState : null;
    if (!existingState && pageType !== ARTICLE_PAGE) return [];

    const { activationTime, activationVisit, returnEvent } = getVisitStatus(
      existingState,
      now,
    );
    const { lastUrl, contentPageCount, contentPagesEvent } =
      getContentPageProgress({
        state: existingState,
        activationVisit,
        pageType: statusCode === 200 ? pageType : undefined,
        url,
      });
    const landingEvent =
      pageType === LIVE_PAGE &&
      statusCode === 200 &&
      activationVisit &&
      existingState &&
      !existingState.landingSent;

    const state: EngagementState = {
      userId,
      activationTime,
      lastActivity: now,
      lastUrl,
      contentPageCount,
      activationVisit,
      returnSent: Boolean(existingState?.returnSent || returnEvent),
      landingSent: Boolean(existingState?.landingSent || landingEvent),
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));

    return [
      ...(returnEvent ? [RETURN_VISIT_EVENT_NAME] : []),
      ...(landingEvent ? [LIVE_PAGE_LANDING_EVENT_NAME] : []),
      ...(contentPagesEvent ? [CONTENT_PAGES_EVENT_NAME] : []),
    ];
  } catch (error) {
    logger.error('live_promo_engagement_storage_error', { error });
    return [];
  }
};

export default getEngagementEvents;
