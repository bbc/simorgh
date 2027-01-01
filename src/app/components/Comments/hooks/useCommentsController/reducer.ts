import type {
  CommentData,
  CommentsPage,
  ForumSettings,
  NewerCommentsPage,
  OptimisticPost,
  SortOrder,
} from '../../types';
import { getPostHeadingId, SECTION_HEADING_ID } from '../../ids';

export type FocusTarget = {
  elementId: string;
  preventScroll: boolean;
};

export type CommentsState = {
  forum: ForumSettings | null;
  comments: CommentData[];
  nextToken: string | null;
  canLoadMore: boolean;
  totalCommentsCount: number;
  sortOrder: SortOrder;
  newCommentsAvailable: boolean;
  optimisticComments: OptimisticPost[];
  hasLoaded: boolean;
  isRevealRequested: boolean;
  isRevealed: boolean;
  listVersion: number;
  focusTarget: FocusTarget | null;
};

export type CommentsAction =
  | { type: 'INITIAL_LOADED'; page: CommentsPage }
  | { type: 'REVEAL_REQUESTED' }
  | { type: 'SORT_LOADED'; sortOrder: SortOrder; page: CommentsPage }
  | { type: 'NEXT_PAGE_LOADED'; page: CommentsPage }
  | { type: 'NEW_COMMENTS_LOADED'; page: NewerCommentsPage }
  | { type: 'NEW_COMMENTS_AVAILABLE' }
  | { type: 'OPTIMISTIC_COMMENT_ADDED'; comment: OptimisticPost }
  | { type: 'FOCUS_CLEARED' };

export const createInitialState = (sortOrder: SortOrder): CommentsState => ({
  forum: null,
  comments: [],
  nextToken: null,
  canLoadMore: false,
  totalCommentsCount: 0,
  sortOrder,
  newCommentsAvailable: false,
  optimisticComments: [],
  hasLoaded: false,
  isRevealRequested: false,
  isRevealed: false,
  listVersion: 0,
  focusTarget: null,
});

const getCommentsNotIn = (
  existingComments: CommentData[],
  incomingComments: CommentData[],
) => {
  const existingIds = new Set(existingComments.map(({ id }) => id));

  return incomingComments.filter(({ id }) => !existingIds.has(id));
};

const getFocusTarget = ({
  comment,
  preventScroll,
}: {
  comment?: CommentData;
  preventScroll: boolean;
}): FocusTarget | null =>
  comment ? { elementId: getPostHeadingId(comment.id), preventScroll } : null;

const revealedState = {
  isRevealRequested: true,
  isRevealed: true,
  focusTarget: { elementId: SECTION_HEADING_ID, preventScroll: false },
};

export const commentsReducer = (
  state: CommentsState,
  action: CommentsAction,
): CommentsState => {
  switch (action.type) {
    case 'INITIAL_LOADED':
      return {
        ...state,
        forum: action.page.forum,
        comments: action.page.comments,
        nextToken: action.page.nextToken,
        canLoadMore: action.page.canLoadMore,
        totalCommentsCount: action.page.totalCommentsCount,
        hasLoaded: true,
        ...(state.isRevealRequested ? revealedState : {}),
      };

    case 'REVEAL_REQUESTED':
      return state.hasLoaded
        ? { ...state, ...revealedState }
        : { ...state, isRevealRequested: true };

    case 'SORT_LOADED':
      return {
        ...state,
        forum: action.page.forum,
        sortOrder: action.sortOrder,
        comments: action.page.comments,
        nextToken: action.page.nextToken,
        canLoadMore: action.page.canLoadMore,
        totalCommentsCount: action.page.totalCommentsCount,
        newCommentsAvailable: false,
        optimisticComments: [],
        listVersion: state.listVersion + 1,
        focusTarget: null,
      };

    case 'NEXT_PAGE_LOADED': {
      const addedComments = getCommentsNotIn(
        state.comments,
        action.page.comments,
      );

      return {
        ...state,
        comments: [...state.comments, ...addedComments],
        nextToken: action.page.nextToken,
        canLoadMore: action.page.canLoadMore,
        optimisticComments: [],
        focusTarget: getFocusTarget({
          comment: addedComments[0],
          preventScroll: true,
        }),
      };
    }

    case 'NEW_COMMENTS_LOADED': {
      const addedComments = getCommentsNotIn(
        state.comments,
        action.page.comments,
      );

      return {
        ...state,
        comments: [...addedComments, ...state.comments],
        totalCommentsCount: action.page.totalCommentsCount,
        newCommentsAvailable: false,
        optimisticComments: [],
        focusTarget: getFocusTarget({
          comment: addedComments[0],
          preventScroll: false,
        }),
      };
    }

    case 'NEW_COMMENTS_AVAILABLE':
      return { ...state, newCommentsAvailable: true };

    case 'OPTIMISTIC_COMMENT_ADDED':
      return {
        ...state,
        optimisticComments: [action.comment, ...state.optimisticComments],
      };

    case 'FOCUS_CLEARED':
      return { ...state, focusTarget: null };

    default:
      return state;
  }
};
