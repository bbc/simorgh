import userEvent from '@testing-library/user-event';
import {
  screen,
  waitFor,
} from '#app/components/react-testing-library-with-providers';
import createMockCommentsService from '../services/mock';
import { createTestComment, createTestReply } from '../testFixtures';
import renderWithComments from '../testHelpers';
import translations from '../translations';
import {
  CommentsService,
  ForumSettings,
  OptimisticPost,
  ReplyData,
} from '../types';
import RepliesList from '.';

const createReplies = (count = 14): ReplyData[] =>
  Array.from({ length: count }, (_, index) => {
    const number = index + 1;

    return createTestReply({
      id: `reply-${number}`,
      reportingId: `reporting-reply-${number}`,
      text: `<p>Reply number ${number}</p>`,
      author: {
        userId: `reader-${number + 1}`,
        displayName: `Reader ${number}`,
      },
    });
  });

const createServiceWithReplies = (replies: ReplyData[]) =>
  createMockCommentsService({
    store: {
      comments: [createTestComment()],
      repliesByCommentId: { 'comment-1': replies },
    },
  });

type RenderRepliesListOptions = {
  replies?: ReplyData[];
  loadedReplyCount?: number;
  optimisticReplies?: OptimisticPost[];
  service?: CommentsService;
  forum?: Partial<ForumSettings>;
  announce?: jest.Mock;
};

const renderRepliesList = ({
  replies = createReplies(),
  loadedReplyCount = 1,
  optimisticReplies = [],
  service = createServiceWithReplies(replies),
  forum,
  announce,
}: RenderRepliesListOptions = {}) =>
  renderWithComments(
    <RepliesList
      comment={createTestComment({
        totalReplies: replies.length,
        replies: replies.slice(0, loadedReplyCount),
      })}
      optimisticReplies={optimisticReplies}
      onReplyPosted={jest.fn()}
    />,
    { service, forum, announce },
  );

const getMoreRepliesButton = (count: number) =>
  screen.getByRole('button', {
    name: `${translations.moreReplies} (${count})`,
  });
const getCheckForNewRepliesButton = () =>
  screen.getByRole('button', { name: translations.checkForNewReplies });

describe('RepliesList', () => {
  describe('loading more replies', () => {
    it('shows the replies already loaded and how many more there are', () => {
      renderRepliesList();

      expect(screen.getByText('Reply number 1')).toBeInTheDocument();
      expect(screen.queryByText('Reply number 2')).not.toBeInTheDocument();
      expect(getMoreRepliesButton(13)).toBeInTheDocument();
      expect(
        screen.queryByRole('button', {
          name: translations.checkForNewReplies,
        }),
      ).not.toBeInTheDocument();
    });

    it('loads replies a page at a time and moves focus to the first new reply', async () => {
      renderRepliesList();

      await userEvent.click(getMoreRepliesButton(13));

      expect(
        await screen.findByRole('button', {
          name: `${translations.moreReplies} (3)`,
        }),
      ).toBeInTheDocument();
      expect(screen.getByText('Reply number 11')).toBeInTheDocument();
      expect(screen.queryByText('Reply number 12')).not.toBeInTheDocument();
      await waitFor(() =>
        expect(
          screen.getByRole('heading', {
            level: 4,
            name: /^Reply by Reader 2 at/,
          }),
        ).toHaveFocus(),
      );

      await userEvent.click(getMoreRepliesButton(3));

      expect(await screen.findByText('Reply number 14')).toBeInTheDocument();
      expect(
        screen.queryByRole('button', {
          name: new RegExp(`^${translations.moreReplies}`),
        }),
      ).not.toBeInTheDocument();
      expect(getCheckForNewRepliesButton()).toBeInTheDocument();
      await waitFor(() =>
        expect(
          screen.getByRole('heading', {
            level: 4,
            name: /^Reply by Reader 12 at/,
          }),
        ).toHaveFocus(),
      );
    });

    it('shows a message and lets the reader try again when loading fails', async () => {
      const service = {
        ...createServiceWithReplies(createReplies()),
        getReplies: jest.fn().mockRejectedValue(new Error('Network failure')),
      };
      renderRepliesList({ service });

      await userEvent.click(getMoreRepliesButton(13));

      expect(
        await screen.findByText(translations.loadingRepliesError),
      ).toBeInTheDocument();
      expect(getMoreRepliesButton(13)).toBeEnabled();
    });
  });

  describe('checking for new replies', () => {
    it('adds replies posted since the last one that was loaded and focuses the first', async () => {
      const replies = createReplies(2);
      const service = createServiceWithReplies(replies);
      await service.postReply({ text: 'A late reply', commentId: 'comment-1' });
      renderRepliesList({ replies, service, loadedReplyCount: 2 });

      await userEvent.click(getCheckForNewRepliesButton());

      expect(await screen.findByText('A late reply')).toBeInTheDocument();
      await waitFor(() =>
        expect(
          screen.getByRole('heading', {
            level: 4,
            name: /^Reply by Local reader at/,
          }),
        ).toHaveFocus(),
      );
    });

    it('tells the reader when there are no new replies', async () => {
      const announce = jest.fn();
      renderRepliesList({
        replies: createReplies(2),
        loadedReplyCount: 2,
        announce,
      });

      await userEvent.click(getCheckForNewRepliesButton());

      await waitFor(() =>
        expect(announce).toHaveBeenCalledWith(translations.noMoreReplies),
      );
    });

    it('shows a message and lets the reader try again when checking fails', async () => {
      const replies = createReplies(2);
      const service = {
        ...createServiceWithReplies(replies),
        getNewReplies: jest
          .fn()
          .mockRejectedValue(new Error('Network failure')),
      };
      renderRepliesList({ replies, service, loadedReplyCount: 2 });

      await userEvent.click(getCheckForNewRepliesButton());

      expect(
        await screen.findByText(translations.checkingRepliesError),
      ).toBeInTheDocument();
      expect(getCheckForNewRepliesButton()).toBeEnabled();
    });

    it('is not offered when only one reply has been loaded', () => {
      renderRepliesList({ replies: createReplies(1) });

      expect(screen.getByText('Reply number 1')).toBeInTheDocument();
      expect(
        screen.queryByRole('button', {
          name: translations.checkForNewReplies,
        }),
      ).not.toBeInTheDocument();
    });

    it('is not offered when the forum is closed', () => {
      renderRepliesList({
        replies: createReplies(2),
        loadedReplyCount: 2,
        forum: { isClosed: true },
      });

      expect(screen.getByText('Reply number 2')).toBeInTheDocument();
      expect(
        screen.queryByRole('button', {
          name: translations.checkForNewReplies,
        }),
      ).not.toBeInTheDocument();
    });
  });

  describe('replies posted by the reader', () => {
    const optimisticReply: OptimisticPost = {
      id: 'mock-post-1',
      text: 'My new reply',
      dateCreated: '2024-01-01T10:00:00.000Z',
      parentCommentId: 'comment-1',
    };

    it('shows the reply straight away while it waits to be posted', () => {
      renderRepliesList({
        replies: createReplies(1),
        optimisticReplies: [optimisticReply],
      });

      expect(screen.getByText('My new reply')).toBeInTheDocument();
      expect(screen.getByText(translations.statusWaiting)).toBeInTheDocument();
    });

    it('does not show the reply twice once it has been loaded', () => {
      renderRepliesList({
        replies: createReplies(1),
        optimisticReplies: [{ ...optimisticReply, id: 'reply-1' }],
      });

      expect(screen.getByText('Reply number 1')).toBeInTheDocument();
      expect(screen.queryByText('My new reply')).not.toBeInTheDocument();
      expect(
        screen.queryByText(translations.statusWaiting),
      ).not.toBeInTheDocument();
    });
  });

  it('renders nothing when there are no replies', () => {
    renderRepliesList({ replies: [], loadedReplyCount: 0 });

    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
