import { useCallback, useEffect, useMemo, useReducer, useRef } from 'react';
import {
  DEFAULT_SORT_ORDER,
  PAGE_SIZES,
  SORT_OPTIONS,
  TIMERS_MS,
} from '../../constants';
import { focusElement, getParticipationMode } from '../../helpers';
import { CommentsTranslations } from '../../translations';
import {
  CommentsService,
  OptimisticPost,
  Participation,
  SortOrder,
} from '../../types';
import useAnnouncer from '../useAnnouncer';
import useInterval from '../useInterval';
import useRequestRunner from '../useRequestRunner';
import useUserIdentity from '../useUserIdentity';
import { commentsReducer, createInitialState } from './reducer';

type UseCommentsControllerParams = {
  service: CommentsService;
  translations: CommentsTranslations;
  isIdctaAvailable: boolean;
  isSignedIn: boolean;
  signInUrl?: string;
  registerUrl?: string;
};

const getSortLabel = (sortOrder: SortOrder) =>
  SORT_OPTIONS.find(({ value }) => value === sortOrder)?.label ?? sortOrder;

const useCommentsController = ({
  service,
  translations,
  isIdctaAvailable,
  isSignedIn,
  signInUrl,
  registerUrl,
}: UseCommentsControllerParams) => {
  const [state, dispatch] = useReducer(
    commentsReducer,
    DEFAULT_SORT_ORDER,
    createInitialState,
  );
  const { request, run } = useRequestRunner();
  const { announcement, announce } = useAnnouncer();
  const identity = useUserIdentity({
    service,
    isEnabled: state.isRevealed && isIdctaAvailable && isSignedIn,
  });

  const latestHeadRef = useRef({
    totalCommentsCount: state.totalCommentsCount,
    listVersion: state.listVersion,
  });
  const isCheckingForNewCommentsRef = useRef(false);

  useEffect(() => {
    latestHeadRef.current = {
      totalCommentsCount: state.totalCommentsCount,
      listVersion: state.listVersion,
    };
  }, [state.totalCommentsCount, state.listVersion]);

  useEffect(() => {
    if (!state.focusTarget) return;

    focusElement(state.focusTarget);
    dispatch({ type: 'FOCUS_CLEARED' });
  }, [state.focusTarget]);

  const loadInitialComments = useCallback(
    () =>
      run({
        type: 'initialData',
        request: () =>
          service.getComments({
            sortOrder: DEFAULT_SORT_ORDER,
            pageSize: PAGE_SIZES.comments,
          }),
        onSuccess: page => dispatch({ type: 'INITIAL_LOADED', page }),
      }),
    [run, service],
  );

  useEffect(() => {
    loadInitialComments();
  }, [loadInitialComments]);

  const reveal = useCallback(() => {
    dispatch({ type: 'REVEAL_REQUESTED' });

    if (!state.hasLoaded) loadInitialComments();
  }, [state.hasLoaded, loadInitialComments]);

  const changeSort = useCallback(
    (sortOrder: SortOrder) =>
      run({
        type: 'sortedComments',
        request: () =>
          service.getComments({ sortOrder, pageSize: PAGE_SIZES.comments }),
        onSuccess: page => {
          dispatch({ type: 'SORT_LOADED', sortOrder, page });
          announce(translations.sortAnnouncement(getSortLabel(sortOrder)));
        },
      }),
    [run, service, announce, translations],
  );

  const loadMoreComments = useCallback(
    () =>
      run({
        type: 'nextPageOfComments',
        request: () =>
          service.getComments({
            sortOrder: state.sortOrder,
            nextToken: state.nextToken,
            pageSize: PAGE_SIZES.comments,
          }),
        onSuccess: page => dispatch({ type: 'NEXT_PAGE_LOADED', page }),
      }),
    [run, service, state.sortOrder, state.nextToken],
  );

  const loadNewComments = useCallback(
    () =>
      run({
        type: 'newCommentsLoad',
        request: () =>
          service.getNewerComments({
            newestCommentId: state.comments[0]?.id,
            pageSize: PAGE_SIZES.newerComments,
          }),
        onSuccess: page => dispatch({ type: 'NEW_COMMENTS_LOADED', page }),
      }),
    [run, service, state.comments],
  );

  const addOptimisticComment = useCallback(
    (comment: OptimisticPost) =>
      dispatch({ type: 'OPTIMISTIC_COMMENT_ADDED', comment }),
    [],
  );

  const checkForNewComments = useCallback(() => {
    if (
      isCheckingForNewCommentsRef.current ||
      document.visibilityState !== 'visible'
    ) {
      return;
    }

    const { totalCommentsCount, listVersion } = state;
    isCheckingForNewCommentsRef.current = true;

    service
      .getNewCommentsCount(totalCommentsCount)
      .then(newCommentsCount => {
        const latestHead = latestHeadRef.current;
        const isOutdated =
          latestHead.totalCommentsCount !== totalCommentsCount ||
          latestHead.listVersion !== listVersion;

        if (newCommentsCount > 0 && !isOutdated) {
          dispatch({ type: 'NEW_COMMENTS_AVAILABLE' });
          announce(translations.newCommentsAvailable);
        }
      })
      .catch(() => undefined)
      .finally(() => {
        isCheckingForNewCommentsRef.current = false;
      });
  }, [service, state, announce, translations]);

  const isCheckingForNewCommentsEnabled =
    state.isRevealed &&
    state.sortOrder === DEFAULT_SORT_ORDER &&
    !state.newCommentsAvailable &&
    request.status !== 'loading';

  useInterval(
    checkForNewComments,
    isCheckingForNewCommentsEnabled ? TIMERS_MS.newCommentsCheck : null,
  );

  const participation: Participation = useMemo(
    () => ({
      mode: getParticipationMode({
        isIdctaAvailable,
        isSignedIn,
        isForumClosed: Boolean(state.forum?.isClosed),
        identity,
      }),
      isIdctaAvailable,
      isSignedIn,
      signInUrl,
      registerUrl,
      identity,
    }),
    [
      isIdctaAvailable,
      isSignedIn,
      state.forum?.isClosed,
      identity,
      signInUrl,
      registerUrl,
    ],
  );

  const actions = useMemo(
    () => ({
      reveal,
      changeSort,
      loadMoreComments,
      loadNewComments,
      addOptimisticComment,
    }),
    [
      reveal,
      changeSort,
      loadMoreComments,
      loadNewComments,
      addOptimisticComment,
    ],
  );

  return {
    state,
    request,
    run,
    announcement,
    announce,
    participation,
    actions,
  };
};

export default useCommentsController;
