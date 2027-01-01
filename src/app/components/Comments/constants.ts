import { SortOrder } from './types';

export const COMMENTS_ANCHOR = 'comments';

export const COMMENTS_LANGUAGE = 'en-GB';

export const SORT_OPTIONS: { value: SortOrder; label: string }[] = [
  { value: 'NewestFirst', label: 'Latest' },
  { value: 'OldestFirst', label: 'Oldest' },
  { value: 'HighestRated', label: 'Highest Rated' },
  { value: 'MostRepliesFirst', label: 'Most Replied' },
];

export const DEFAULT_SORT_ORDER: SortOrder = 'NewestFirst';

export const TIMERS_MS = {
  optimisticStatusCheck: 5000,
  newCommentsCheck: 15000,
  slowRequestWarning: 5000,
  requestTimeout: 30000,
  announcementDelay: 200,
};

export const PAGE_SIZES = {
  comments: 10,
  replies: 10,
  firstReplies: 11,
  newerComments: 50,
};

export const DEFAULT_COMMENT_TEXT_LIMIT = 300;
