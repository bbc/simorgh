import { MOCK_USER_ID } from './services/mock/fixtures';
import {
  CommentData,
  CommentsPage,
  ForumSettings,
  Participation,
  ReplyData,
} from './types';

export const FORUM_SETTINGS: ForumSettings = {
  isClosed: false,
  isPreModerated: false,
  commentTextLimit: 300,
  rulesUrl: 'https://example.com/rules',
  allowSorting: true,
  allowNegativeReactions: true,
  createForum: false,
};

export const READY_PARTICIPATION: Participation = {
  mode: 'ready',
  isIdctaAvailable: true,
  isSignedIn: true,
  identity: { status: 'ready', userId: MOCK_USER_ID },
};

export const SIGNED_OUT_PARTICIPATION: Participation = {
  mode: 'signedOut',
  isIdctaAvailable: true,
  isSignedIn: false,
  signInUrl: 'https://example.com/signin',
  registerUrl: 'https://example.com/register',
  identity: { status: 'idle' },
};

export const READ_ONLY_PARTICIPATION: Participation = {
  mode: 'readOnly',
  isIdctaAvailable: false,
  isSignedIn: false,
  identity: { status: 'idle' },
};

export const createTestReply = (
  overrides: Partial<ReplyData> = {},
): ReplyData => ({
  id: 'reply-1',
  commentId: 'comment-1',
  reportingId: 'reporting-reply-1',
  text: '<p>A reply</p>',
  dateCreated: '2024-01-01T10:00:00.000Z',
  rating: { positive: 0, negative: 0 },
  author: { userId: 'reader-2', displayName: 'Sam Okafor' },
  status: 'pass',
  distressMessage: null,
  replyTo: null,
  ...overrides,
});

export const createTestComment = (
  overrides: Partial<CommentData> = {},
): CommentData => ({
  id: 'comment-1',
  reportingId: 'reporting-comment-1',
  text: '<p>A comment</p>',
  dateCreated: '2024-01-01T09:00:00.000Z',
  rating: { positive: 2, negative: 1 },
  author: { userId: 'reader-1', displayName: 'Alex Morgan' },
  status: 'pass',
  distressMessage: null,
  totalReplies: 0,
  replies: [],
  ...overrides,
});

export const createTestCommentsPage = (
  overrides: Partial<CommentsPage> = {},
): CommentsPage => ({
  forum: FORUM_SETTINGS,
  comments: [createTestComment()],
  nextToken: null,
  canLoadMore: false,
  totalCommentsCount: 1,
  ...overrides,
});
