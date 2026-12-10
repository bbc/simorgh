import {
  ARTICLE_PAGE,
  CORRESPONDENT_STORY_PAGE,
  LIVE_PAGE,
  MEDIA_ARTICLE_PAGE,
  PHOTO_GALLERY_PAGE,
  STORY_PAGE,
} from '#app/routes/utils/pageTypes';
import Cookie from 'js-cookie';
import { CKNS_MVT_COOKIE_NAME } from '#app/lib/utilities/getOrCreateCknsMvtCookie';
import nodeLogger from '#lib/logger.node';
import onClient from '#lib/utilities/onClient';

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
    typeof state.returnSent === 'boolean'
  );
};

type Props = {
  userId: string;
  pageType?: string;
  url: string;
  now: number;
};

const readEngagementState = () => {
  const storedValue = window.localStorage.getItem(STORAGE_KEY);
  const state: unknown = storedValue ? JSON.parse(storedValue) : null;
  if (state !== null && !isEngagementState(state)) {
    throw new Error('Invalid live promo engagement state');
  }
  return state;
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

const getEngagementEvents = ({ userId, pageType, url, now }: Props) => {
  try {
    const storedState = readEngagementState();
    const existingState =
      storedState && storedState.userId === userId ? storedState : null;
    if (!existingState && pageType !== ARTICLE_PAGE) return [];
    if (existingState && now < existingState.lastActivity) {
      throw new Error('Live promo engagement clock moved backwards');
    }

    const newVisit = existingState
      ? now - existingState.lastActivity > VISIT_TIMEOUT_MS
      : false;
    const activationTime = existingState?.activationTime ?? now;
    const activationVisit = existingState
      ? existingState.activationVisit && !newVisit
      : true;
    const isNewContentPage =
      activationVisit &&
      CONTENT_PAGE_TYPES.includes(pageType ?? '') &&
      existingState?.lastUrl !== url;
    const previousCount = existingState?.contentPageCount ?? 0;
    const contentPageCount = isNewContentPage
      ? Math.min(previousCount + 1, CONTENT_PAGE_THRESHOLD)
      : previousCount;
    const returnEvent =
      newVisit &&
      !existingState?.returnSent &&
      now - activationTime <= RETURN_WINDOW_MS;

    const state: EngagementState = {
      userId,
      activationTime,
      lastActivity: now,
      lastUrl: url,
      contentPageCount,
      activationVisit,
      returnSent: Boolean(existingState?.returnSent || returnEvent),
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));

    return [
      ...(returnEvent ? [RETURN_VISIT_EVENT_NAME] : []),
      ...(previousCount < CONTENT_PAGE_THRESHOLD &&
      contentPageCount === CONTENT_PAGE_THRESHOLD
        ? [CONTENT_PAGES_EVENT_NAME]
        : []),
    ];
  } catch (error) {
    logger.error('live_promo_engagement_storage_error', { error });
    return [];
  }
};

export default getEngagementEvents;
