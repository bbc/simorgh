import isLocal from '#app/lib/utilities/isLocal';
import { CommentsService, ForumParams } from '../types';
import CommentsUnavailableError from './CommentsUnavailableError';

const LOCAL_LATENCY_MS = 400;

export const createUnavailableService = ({
  assetId,
}: ForumParams): CommentsService => {
  const unavailable = () =>
    Promise.reject(
      new CommentsUnavailableError(
        `No comments service is configured for ${assetId}`,
      ),
    );

  return {
    getComments: unavailable,
    getNewerComments: unavailable,
    getNewCommentsCount: unavailable,
    getReplies: unavailable,
    getNewReplies: unavailable,
    getCommentStatus: unavailable,
    getReplyStatus: unavailable,
    postComment: unavailable,
    postReply: unavailable,
    react: unavailable,
    getUserIdentity: unavailable,
  };
};

const createLazyService = (
  loadService: () => Promise<CommentsService>,
): CommentsService => {
  let loading: Promise<CommentsService> | undefined;

  const load = () => {
    loading =
      loading ??
      loadService().catch(error => {
        loading = undefined;
        throw error;
      });

    return loading;
  };

  return {
    getComments: params => load().then(service => service.getComments(params)),
    getNewerComments: params =>
      load().then(service => service.getNewerComments(params)),
    getNewCommentsCount: params =>
      load().then(service => service.getNewCommentsCount(params)),
    getReplies: params => load().then(service => service.getReplies(params)),
    getNewReplies: params =>
      load().then(service => service.getNewReplies(params)),
    getCommentStatus: params =>
      load().then(service => service.getCommentStatus(params)),
    getReplyStatus: params =>
      load().then(service => service.getReplyStatus(params)),
    postComment: params => load().then(service => service.postComment(params)),
    postReply: params => load().then(service => service.postReply(params)),
    react: params => load().then(service => service.react(params)),
    getUserIdentity: () => load().then(service => service.getUserIdentity()),
  };
};

const loadMockService = async () => {
  const { default: createMockCommentsService } = await import('./mock');

  return createMockCommentsService({
    latencyMs: LOCAL_LATENCY_MS,
    simulateIncomingComment: true,
  });
};

const shouldUseMockService = () => isLocal() || Boolean(process.env.STORYBOOK);

const createCommentsService = (forum: ForumParams): CommentsService =>
  shouldUseMockService()
    ? createLazyService(loadMockService)
    : createUnavailableService(forum);

export default createCommentsService;
