export type SortOrder =
  | 'NewestFirst'
  | 'OldestFirst'
  | 'HighestRated'
  | 'MostRepliesFirst';

export type ReactionType = 'like' | 'dislike';

export type PostStatus = 'pass' | 'fail' | 'refer';

export type ModerationCheckStatus = 'UNMODERATED' | 'PASS' | 'FAIL' | 'PENDING';

export type OptimisticPostStatus = 'WAITING' | ModerationCheckStatus;

export type CommentAuthor = {
  userId?: string | null;
  displayName?: string | null;
  avatarUrl?: string | null;
  description?: string | null;
  isNotable?: boolean;
};

export type CommentRating = {
  positive: number;
  negative: number;
};

export type ReplyTarget = {
  authorName?: string | null;
  text?: string | null;
};

export type Post = {
  id: string;
  reportingId: string;
  text: string;
  dateCreated: string;
  rating: CommentRating;
  author: CommentAuthor;
  status: PostStatus;
  distressMessage?: string | null;
};

export type ReplyData = Post & {
  commentId: string;
  replyTo?: ReplyTarget | null;
};

export type CommentData = Post & {
  totalReplies: number;
  replies: ReplyData[];
};

export type ForumSettings = {
  isClosed: boolean;
  isPreModerated: boolean;
  commentTextLimit: number;
  rulesUrl: string;
  allowSorting: boolean;
  allowNegativeReactions: boolean;
  createForum: boolean;
};

export type CommentsPage = {
  forum: ForumSettings;
  comments: CommentData[];
  nextToken: string | null;
  canLoadMore: boolean;
  totalCommentsCount: number;
};

export type NewerCommentsPage = {
  comments: CommentData[];
  totalCommentsCount: number;
};

export type RepliesPage = {
  replies: ReplyData[];
  nextToken: string | null;
};

export type UserIdentity = {
  id?: string;
  isBanned: boolean;
};

export type IdentityState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'ready'; userId: string }
  | { status: 'banned' }
  | { status: 'error' };

export type ParticipationMode = 'readOnly' | 'signedOut' | 'ready';

export type Participation = {
  mode: ParticipationMode;
  isIdctaAvailable: boolean;
  isSignedIn: boolean;
  signInUrl?: string;
  registerUrl?: string;
  identity: IdentityState;
};

export type PostResult = {
  id: string;
  dateCreated?: string;
};

export type ForumParams = {
  assetId: string;
  optimoUrn: string;
  canonicalUrl?: string;
};

export type GetCommentsParams = {
  sortOrder: SortOrder;
  nextToken?: string | null;
  pageSize?: number;
};

export type GetNewerCommentsParams = {
  newestCommentId?: string;
  pageSize?: number;
};

export type GetRepliesParams = {
  commentId: string;
  nextToken?: string | null;
  pageSize: number;
};

export type GetNewRepliesParams = {
  commentId: string;
  lastReplyId: string;
  pageSize: number;
};

export type PostCommentParams = {
  text: string;
  createForum: boolean;
};

export type PostReplyParams = {
  text: string;
  commentId: string;
  replyId?: string;
};

export type ReactParams = {
  commentId: string;
  parentCommentId?: string;
  reactionType: ReactionType;
};

export type ReplyStatusParams = {
  commentId: string;
  replyId: string;
};

export type CommentsService = {
  getComments: (params: GetCommentsParams) => Promise<CommentsPage>;
  getNewerComments: (
    params: GetNewerCommentsParams,
  ) => Promise<NewerCommentsPage>;
  getNewCommentsCount: (knownCommentsCount: number) => Promise<number>;
  getReplies: (params: GetRepliesParams) => Promise<RepliesPage>;
  getNewReplies: (params: GetNewRepliesParams) => Promise<RepliesPage>;
  getCommentStatus: (commentId: string) => Promise<ModerationCheckStatus>;
  getReplyStatus: (params: ReplyStatusParams) => Promise<ModerationCheckStatus>;
  postComment: (params: PostCommentParams) => Promise<PostResult>;
  postReply: (params: PostReplyParams) => Promise<PostResult>;
  react: (params: ReactParams) => Promise<void>;
  getUserIdentity: () => Promise<UserIdentity | null>;
};

export type OptimisticPost = {
  id: string;
  text: string;
  dateCreated: string;
  parentCommentId?: string;
};

export type RequestType =
  | 'initialData'
  | 'nextPageOfComments'
  | 'sortedComments'
  | 'newCommentsCheck'
  | 'newCommentsLoad'
  | 'nextPageOfReplies'
  | 'newReplies';
