import {
  CommentData,
  CommentsPage,
  CommentsService,
  ForumSettings,
  ModerationCheckStatus,
  PostResult,
  ReplyData,
  SortOrder,
  UserIdentity,
} from '../../types';
import { DEFAULT_COMMENT_TEXT_LIMIT, PAGE_SIZES } from '../../constants';
import CommentsServiceError from '../CommentsServiceError';
import {
  createFixtureStore,
  createPost,
  FixtureStore,
  MOCK_USER_ID,
  MOCK_USER_NAME,
  StoredComment,
} from './fixtures';

export type MockCommentsServiceOptions = {
  latencyMs?: number;
  forum?: Partial<ForumSettings>;
  userIdentity?: UserIdentity | null;
  store?: FixtureStore;
  simulateIncomingComment?: boolean;
};

const DEFAULT_FORUM_SETTINGS: ForumSettings = {
  isClosed: false,
  isPreModerated: false,
  commentTextLimit: DEFAULT_COMMENT_TEXT_LIMIT,
  rulesUrl:
    'https://www.bbc.co.uk/usingthebbc/terms/what-are-the-rules-for-commenting',
  allowSorting: true,
  allowNegativeReactions: true,
  createForum: false,
};

const HTML_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

const toHtmlParagraphs = (text: string) =>
  text
    .split(/\n+/)
    .map(
      line =>
        `<p>${line.replace(/[&<>"']/g, character => HTML_ESCAPES[character])}</p>`,
    )
    .join('');

const getTime = ({ dateCreated }: StoredComment) => Date.parse(dateCreated);

const getScore = ({ rating }: StoredComment) =>
  rating.positive - rating.negative;

const sortComments = (
  comments: StoredComment[],
  sortOrder: SortOrder,
  repliesByCommentId: FixtureStore['repliesByCommentId'],
) => {
  const newestFirst = [...comments].sort((a, b) => getTime(b) - getTime(a));
  const countReplies = ({ id }: StoredComment) =>
    repliesByCommentId[id]?.length ?? 0;

  switch (sortOrder) {
    case 'OldestFirst':
      return [...newestFirst].reverse();
    case 'HighestRated':
      return [...newestFirst].sort((a, b) => getScore(b) - getScore(a));
    case 'MostRepliesFirst':
      return [...newestFirst].sort((a, b) => countReplies(b) - countReplies(a));
    default:
      return newestFirst;
  }
};

const getModerationOutcome = ({
  text,
  isPreModerated,
}: {
  text: string;
  isPreModerated: boolean;
}): ModerationCheckStatus => {
  const lowerCaseText = text.toLowerCase();

  if (lowerCaseText.includes('fail')) return 'FAIL';
  if (lowerCaseText.includes('pending') || isPreModerated) return 'PENDING';

  return 'PASS';
};

const createMockCommentsService = ({
  latencyMs = 0,
  forum: forumOverrides,
  userIdentity = { id: MOCK_USER_ID, isBanned: false },
  store = createFixtureStore(),
  simulateIncomingComment = false,
}: MockCommentsServiceOptions = {}): CommentsService => {
  const forum: ForumSettings = { ...DEFAULT_FORUM_SETTINGS, ...forumOverrides };

  let state = store;
  let postCount = 0;
  let lastPostedText: string | undefined;
  let hasSimulatedIncomingComment = false;
  const moderationByPostId = new Map<string, ModerationCheckStatus>();
  const reactedPostIds = new Set<string>();

  const respond = <T>(getValue: () => T): Promise<T> =>
    latencyMs > 0
      ? new Promise((resolve, reject) => {
          setTimeout(() => {
            try {
              resolve(getValue());
            } catch (error) {
              reject(error);
            }
          }, latencyMs);
        })
      : Promise.resolve().then(getValue);

  const getReplies = (commentId: string) =>
    state.repliesByCommentId[commentId] ?? [];

  const toCommentData = (comment: StoredComment): CommentData => {
    const replies = getReplies(comment.id);

    return {
      ...comment,
      totalReplies: replies.length,
      replies: replies.slice(0, 1),
    };
  };

  const addComment = (comment: StoredComment) => {
    state = { ...state, comments: [...state.comments, comment] };
  };

  const addReply = (reply: ReplyData) => {
    state = {
      ...state,
      repliesByCommentId: {
        ...state.repliesByCommentId,
        [reply.commentId]: [...getReplies(reply.commentId), reply],
      },
    };
  };

  const validatePost = (text: string) => {
    if (forum.isClosed) {
      throw new CommentsServiceError({ errorCode: 'RESOURCE_CLOSED' });
    }

    if (!text.trim()) {
      throw new CommentsServiceError({ errorCode: 'VALIDATION_ERROR' });
    }

    if (text.toLowerCase().includes('profanity')) {
      throw new CommentsServiceError({ errorCode: 'PROFANITY_FOUND' });
    }

    if (text === lastPostedText) {
      throw new CommentsServiceError({ errorCode: 'DUPLICATE_SUBMISSION' });
    }
  };

  const createNewPost = (text: string) => {
    postCount += 1;
    lastPostedText = text;

    return createPost({
      id: `mock-post-${postCount}`,
      text: toHtmlParagraphs(text),
      author: { userId: MOCK_USER_ID, displayName: MOCK_USER_NAME },
      createdAt: new Date(),
    });
  };

  const publishUnlessHeldBack = ({
    text,
    publish,
    id,
  }: {
    text: string;
    publish: () => void;
    id: string;
  }) => {
    const outcome = getModerationOutcome({
      text,
      isPreModerated: forum.isPreModerated,
    });
    moderationByPostId.set(id, outcome);

    if (outcome === 'PASS') publish();
  };

  const findPost = (postId: string, parentCommentId?: string) =>
    parentCommentId
      ? getReplies(parentCommentId).find(({ id }) => id === postId)
      : state.comments.find(({ id }) => id === postId);

  const getCommentsAfter = (newestCommentId?: string) => {
    if (!newestCommentId) return state.comments;

    const newestIndex = state.comments.findIndex(
      ({ id }) => id === newestCommentId,
    );

    return newestIndex === -1 ? [] : state.comments.slice(newestIndex + 1);
  };

  const updateRating = ({
    postId,
    parentCommentId,
    key,
  }: {
    postId: string;
    parentCommentId?: string;
    key: 'positive' | 'negative';
  }) => {
    const increment = <T extends StoredComment>(post: T): T =>
      post.id === postId
        ? { ...post, rating: { ...post.rating, [key]: post.rating[key] + 1 } }
        : post;

    state = parentCommentId
      ? {
          ...state,
          repliesByCommentId: {
            ...state.repliesByCommentId,
            [parentCommentId]: getReplies(parentCommentId).map(increment),
          },
        }
      : { ...state, comments: state.comments.map(increment) };
  };

  return {
    getComments: ({
      sortOrder,
      nextToken,
      pageSize = PAGE_SIZES.comments,
    }): Promise<CommentsPage> =>
      respond(() => {
        const sorted = sortComments(
          state.comments,
          sortOrder,
          state.repliesByCommentId,
        );
        const offset = nextToken ? Number(nextToken) : 0;
        const nextOffset = offset + pageSize;
        const canLoadMore = nextOffset < sorted.length;

        return {
          forum,
          comments: sorted.slice(offset, nextOffset).map(toCommentData),
          nextToken: canLoadMore ? String(nextOffset) : null,
          canLoadMore,
          totalCommentsCount: sorted.length,
        };
      }),

    getNewerComments: ({
      newestCommentId,
      pageSize = PAGE_SIZES.newerComments,
    }) =>
      respond(() => ({
        comments: [...getCommentsAfter(newestCommentId)]
          .reverse()
          .slice(0, pageSize)
          .map(toCommentData),
        totalCommentsCount: state.comments.length,
      })),

    getNewCommentsCount: knownCommentsCount =>
      respond(() => {
        if (simulateIncomingComment && !hasSimulatedIncomingComment) {
          hasSimulatedIncomingComment = true;
          addComment(
            createPost({
              id: 'mock-incoming-comment',
              text: '<p>A new comment arrived while you were reading.</p>',
              author: { userId: 'reader-3', displayName: 'Priya Nair' },
              createdAt: new Date(),
            }),
          );
        }

        return Math.max(0, state.comments.length - knownCommentsCount);
      }),

    getReplies: ({ commentId, nextToken, pageSize }) =>
      respond(() => {
        const replies = getReplies(commentId);
        const offset = nextToken ? Number(nextToken) : 0;
        const nextOffset = offset + pageSize;

        return {
          replies: replies.slice(offset, nextOffset),
          nextToken: nextOffset < replies.length ? String(nextOffset) : null,
        };
      }),

    getNewReplies: ({ commentId, lastReplyId, pageSize }) =>
      respond(() => {
        const replies = getReplies(commentId);
        const lastIndex = replies.findIndex(({ id }) => id === lastReplyId);

        return {
          replies: replies.slice(lastIndex + 1, lastIndex + 1 + pageSize),
          nextToken: null,
        };
      }),

    getCommentStatus: commentId =>
      respond(() => moderationByPostId.get(commentId) ?? 'UNMODERATED'),

    getReplyStatus: ({ replyId }) =>
      respond(() => moderationByPostId.get(replyId) ?? 'UNMODERATED'),

    postComment: ({ text }): Promise<PostResult> =>
      respond(() => {
        validatePost(text);
        const comment = createNewPost(text);
        publishUnlessHeldBack({
          text,
          id: comment.id,
          publish: () => addComment(comment),
        });

        return { id: comment.id, dateCreated: comment.dateCreated };
      }),

    postReply: ({ text, commentId, replyId }): Promise<PostResult> =>
      respond(() => {
        validatePost(text);
        const post = createNewPost(text);
        const target = replyId ? findPost(replyId, commentId) : undefined;
        const reply: ReplyData = {
          ...post,
          commentId,
          replyTo: target
            ? { authorName: target.author.displayName, text: target.text }
            : null,
        };
        publishUnlessHeldBack({
          text,
          id: reply.id,
          publish: () => addReply(reply),
        });

        return { id: reply.id, dateCreated: reply.dateCreated };
      }),

    react: ({ commentId, parentCommentId, reactionType }) =>
      respond(() => {
        if (!findPost(commentId, parentCommentId)) {
          throw new CommentsServiceError({
            errorCode: 'NOT_FOUND',
            statusCode: 404,
          });
        }

        if (reactedPostIds.has(commentId)) {
          throw new CommentsServiceError({ errorCode: 'DUPLICATE_REACTION' });
        }

        reactedPostIds.add(commentId);
        updateRating({
          postId: commentId,
          parentCommentId,
          key: reactionType === 'like' ? 'positive' : 'negative',
        });
      }),

    getUserIdentity: () => respond(() => userIdentity),
  };
};

export default createMockCommentsService;
