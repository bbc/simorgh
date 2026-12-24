import {
  createTestComment,
  createTestCommentsPage,
  FORUM_SETTINGS,
} from '../../testFixtures';
import { commentsReducer, createInitialState } from './reducer';

const firstComment = createTestComment({ id: 'comment-1' });
const secondComment = createTestComment({ id: 'comment-2' });
const thirdComment = createTestComment({ id: 'comment-3' });

const loadedState = commentsReducer(createInitialState('NewestFirst'), {
  type: 'INITIAL_LOADED',
  page: createTestCommentsPage({
    comments: [firstComment, secondComment],
    nextToken: 'token-1',
    canLoadMore: true,
    totalCommentsCount: 5,
  }),
});

describe('commentsReducer', () => {
  describe('revealing comments', () => {
    it('keeps the comments hidden when they load before a reveal is requested', () => {
      expect(loadedState).toMatchObject({
        hasLoaded: true,
        isRevealRequested: false,
        isRevealed: false,
        forum: FORUM_SETTINGS,
        totalCommentsCount: 5,
        canLoadMore: true,
        nextToken: 'token-1',
      });
    });

    it('reveals immediately and focuses the heading when the comments have loaded', () => {
      expect(
        commentsReducer(loadedState, { type: 'REVEAL_REQUESTED' }),
      ).toMatchObject({
        isRevealed: true,
        focusTarget: { elementId: 'section-heading', preventScroll: false },
      });
    });

    it('waits for the comments to load before revealing them', () => {
      const requestedState = commentsReducer(
        createInitialState('NewestFirst'),
        {
          type: 'REVEAL_REQUESTED',
        },
      );

      expect(requestedState).toMatchObject({
        isRevealRequested: true,
        isRevealed: false,
      });

      expect(
        commentsReducer(requestedState, {
          type: 'INITIAL_LOADED',
          page: createTestCommentsPage(),
        }),
      ).toMatchObject({
        hasLoaded: true,
        isRevealed: true,
        focusTarget: { elementId: 'section-heading', preventScroll: false },
      });
    });
  });

  describe('SORT_LOADED', () => {
    it('replaces the list and resets list scoped state', () => {
      const state = commentsReducer(
        commentsReducer(loadedState, { type: 'NEW_COMMENTS_AVAILABLE' }),
        {
          type: 'OPTIMISTIC_COMMENT_ADDED',
          comment: { id: 'new', text: 'Hi', dateCreated: '2024-01-01' },
        },
      );

      expect(
        commentsReducer(state, {
          type: 'SORT_LOADED',
          sortOrder: 'OldestFirst',
          page: createTestCommentsPage({
            comments: [thirdComment],
            totalCommentsCount: 1,
          }),
        }),
      ).toMatchObject({
        sortOrder: 'OldestFirst',
        comments: [thirdComment],
        newCommentsAvailable: false,
        optimisticComments: [],
        listVersion: 1,
        focusTarget: null,
        canLoadMore: false,
        nextToken: null,
      });
    });
  });

  describe('NEXT_PAGE_LOADED', () => {
    it('appends new comments, skipping duplicates, and focuses the first added comment', () => {
      expect(
        commentsReducer(loadedState, {
          type: 'NEXT_PAGE_LOADED',
          page: createTestCommentsPage({
            comments: [secondComment, thirdComment],
            nextToken: null,
            canLoadMore: false,
          }),
        }),
      ).toMatchObject({
        comments: [firstComment, secondComment, thirdComment],
        nextToken: null,
        canLoadMore: false,
        focusTarget: {
          elementId: 'post-heading-comment-3',
          preventScroll: true,
        },
      });
    });

    it('does not move focus when every comment was already shown', () => {
      expect(
        commentsReducer(loadedState, {
          type: 'NEXT_PAGE_LOADED',
          page: createTestCommentsPage({ comments: [firstComment] }),
        }).focusTarget,
      ).toBeNull();
    });
  });

  describe('NEW_COMMENTS_LOADED', () => {
    it('prepends new comments, updates the total and focuses the first one', () => {
      const stateWithNewComments = commentsReducer(loadedState, {
        type: 'NEW_COMMENTS_AVAILABLE',
      });

      expect(
        commentsReducer(stateWithNewComments, {
          type: 'NEW_COMMENTS_LOADED',
          page: {
            comments: [thirdComment, firstComment],
            totalCommentsCount: 6,
          },
        }),
      ).toMatchObject({
        comments: [thirdComment, firstComment, secondComment],
        totalCommentsCount: 6,
        newCommentsAvailable: false,
        optimisticComments: [],
        focusTarget: {
          elementId: 'post-heading-comment-3',
          preventScroll: false,
        },
      });
    });
  });

  describe('optimistic comments and focus', () => {
    it('shows the newest optimistic comment first', () => {
      const first = { id: 'a', text: 'A', dateCreated: '2024-01-01' };
      const second = { id: 'b', text: 'B', dateCreated: '2024-01-02' };
      const state = [first, second].reduce(
        (current, comment) =>
          commentsReducer(current, {
            type: 'OPTIMISTIC_COMMENT_ADDED',
            comment,
          }),
        loadedState,
      );

      expect(state.optimisticComments).toEqual([second, first]);
    });

    it('clears the focus target', () => {
      const revealedState = commentsReducer(loadedState, {
        type: 'REVEAL_REQUESTED',
      });

      expect(
        commentsReducer(revealedState, { type: 'FOCUS_CLEARED' }).focusTarget,
      ).toBeNull();
    });
  });
});
