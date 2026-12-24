import { COMMENTS_ANCHOR } from './constants';
import CommentsServiceError from './services/CommentsServiceError';
import { CommentsTranslations } from './translations';
import {
  IdentityState,
  OptimisticPost,
  ParticipationMode,
  PostResult,
  ReplyData,
} from './types';

const HTML_TAG_PATTERN = /(<([^>]+)>)/gi;

export const getAvatarLetter = (name?: string | null) => {
  const firstCharacter = (name ?? '').replace(/[^a-zA-Z0-9]/g, '').charAt(0);

  return firstCharacter ? firstCharacter.toUpperCase() : 'U';
};

export const cleanString = (text?: string | null) =>
  (text ?? '')
    .replace(HTML_TAG_PATTERN, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();

export const getSubstringOfWords = (text: string, maxLength: number) => {
  if (text.length <= maxLength) return text;

  const trimmed = text.slice(0, maxLength + 1);
  const lastSpace = trimmed.lastIndexOf(' ');

  return (
    lastSpace > 0 ? trimmed.slice(0, lastSpace) : text.slice(0, maxLength)
  ).trim();
};

const formatDay = (date: Date, timeZone: string) =>
  new Intl.DateTimeFormat('en-GB', {
    timeZone,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  }).format(date);

const formatTime = (date: Date, timeZone: string) =>
  new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);

const formatDayAndMonth = (date: Date, timeZone: string) =>
  new Intl.DateTimeFormat('en-GB', {
    timeZone,
    day: 'numeric',
    month: 'long',
  }).format(date);

const formatYear = (date: Date, timeZone: string) =>
  new Intl.DateTimeFormat('en-GB', { timeZone, year: 'numeric' }).format(date);

type FormatCommentDateParams = {
  isoDate: string;
  timezone?: string;
  now?: Date;
};

export const formatCommentDate = ({
  isoDate,
  timezone = 'UTC',
  now = new Date(),
}: FormatCommentDateParams) => {
  const date = new Date(isoDate);

  if (Number.isNaN(date.getTime())) return '';

  const timeZone = timezone || 'UTC';

  try {
    const time = formatTime(date, timeZone);

    if (formatDay(date, timeZone) === formatDay(now, timeZone)) return time;

    const dateWithoutYear = `${time} ${formatDayAndMonth(date, timeZone)}`;

    return formatYear(date, timeZone) === formatYear(now, timeZone)
      ? dateWithoutYear
      : `${dateWithoutYear} ${formatYear(date, timeZone)}`;
  } catch {
    return date.toISOString();
  }
};

export const addCommentsAnchorToReturnUrl = (url?: string | null) => {
  if (!url) return undefined;

  try {
    const accountUrl = new URL(url);
    const returnTo = accountUrl.searchParams.get('ptrt');

    if (!returnTo) return url;

    const returnUrl = new URL(returnTo);
    returnUrl.hash = COMMENTS_ANCHOR;
    accountUrl.searchParams.set('ptrt', returnUrl.toString());

    return accountUrl.toString();
  } catch {
    return url;
  }
};

export const mergeReplies = (
  existingReplies: ReplyData[],
  incomingReplies: ReplyData[],
) => {
  const existingIds = new Set(existingReplies.map(({ id }) => id));

  return [
    ...existingReplies,
    ...incomingReplies.filter(({ id }) => !existingIds.has(id)),
  ];
};

type CreateOptimisticPostParams = {
  result: PostResult;
  text: string;
  parentCommentId?: string;
};

export const createOptimisticPost = ({
  result,
  text,
  parentCommentId,
}: CreateOptimisticPostParams): OptimisticPost => ({
  id: result.id,
  text,
  dateCreated: result.dateCreated ?? new Date().toISOString(),
  parentCommentId,
});

export const getPostErrorMessage = (
  error: unknown,
  translations: CommentsTranslations,
) => {
  const errorMessages: Record<string, string> = {
    DUPLICATE_SUBMISSION: translations.duplicateSubmission,
    VALIDATION_ERROR: translations.invalidText,
    PROFANITY_FOUND: translations.profanity,
    RESOURCE_CLOSED: translations.resourceClosed,
    NOT_AUTHORISED_ERROR: translations.notAuthorised,
  };

  const errorCode =
    error instanceof CommentsServiceError ? error.errorCode : undefined;

  return (errorCode && errorMessages[errorCode]) || translations.postError;
};

export const getReactionErrorMessage = (
  error: unknown,
  translations: CommentsTranslations,
) => {
  const errorCode =
    error instanceof CommentsServiceError ? error.errorCode : undefined;

  if (errorCode === 'DUPLICATE_REACTION') {
    return {
      title: translations.duplicateReactionTitle,
      message: translations.duplicateReactionMessage,
    };
  }

  if (errorCode === 'NOT_AUTHORISED_ERROR') {
    return {
      title: translations.reactionErrorTitle,
      message: translations.notAuthorised,
    };
  }

  return {
    title: translations.reactionErrorTitle,
    message: translations.reactionErrorMessage,
  };
};

type GetParticipationModeParams = {
  isIdctaAvailable: boolean;
  isSignedIn: boolean;
  isForumClosed: boolean;
  identity: IdentityState;
};

export const getParticipationMode = ({
  isIdctaAvailable,
  isSignedIn,
  isForumClosed,
  identity,
}: GetParticipationModeParams): ParticipationMode => {
  if (!isIdctaAvailable || isForumClosed) return 'readOnly';
  if (!isSignedIn) return 'signedOut';

  return identity.status === 'ready' ? 'ready' : 'readOnly';
};

type FocusElementParams = {
  elementId: string;
  preventScroll?: boolean;
};

export const focusElement = ({
  elementId,
  preventScroll = false,
}: FocusElementParams) => {
  const element = document.getElementById(elementId);

  if (!element) return;

  const { scrollX, scrollY } = window;

  element.focus({ preventScroll });

  // Browsers without focus option support scroll regardless, so undo it
  if (
    preventScroll &&
    (window.scrollX !== scrollX || window.scrollY !== scrollY)
  ) {
    window.scrollTo(scrollX, scrollY);
  }
};
