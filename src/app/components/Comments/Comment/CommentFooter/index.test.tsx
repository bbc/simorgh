import userEvent from '@testing-library/user-event';
import {
  screen,
  waitFor,
} from '#app/components/react-testing-library-with-providers';
import CommentsServiceError from '../../services/CommentsServiceError';
import createMockCommentsService from '../../services/mock';
import {
  createTestComment,
  createTestReply,
  READ_ONLY_PARTICIPATION,
  SIGNED_OUT_PARTICIPATION,
} from '../../testFixtures';
import renderWithComments, {
  RenderWithCommentsOptions,
} from '../../testHelpers';
import translations from '../../translations';
import { CommentData } from '../../types';
import CommentFooter from '.';

type RenderFooterOptions = RenderWithCommentsOptions & {
  post?: CommentData;
  onReplyPosted?: jest.Mock;
};

const createServiceWithComment = () =>
  createMockCommentsService({
    store: { comments: [createTestComment()], repliesByCommentId: {} },
  });

const renderFooter = ({
  post = createTestComment(),
  onReplyPosted,
  ...options
}: RenderFooterOptions = {}) =>
  renderWithComments(
    <CommentFooter
      post={post}
      threadCommentId="comment-1"
      onReplyPosted={onReplyPosted}
    />,
    options,
  );

const getReplyButton = () =>
  screen.getByRole('button', {
    name: translations.replyLabel('Alex Morgan'),
  });
const getLikeButton = (count = 2) =>
  screen.getByRole('button', { name: translations.like(count) });
const getDislikeButton = (count = 1) =>
  screen.getByRole('button', { name: translations.dislike(count) });

describe('CommentFooter', () => {
  describe('reactions', () => {
    it('shows the number of likes and dislikes', () => {
      renderFooter();

      expect(getLikeButton()).toBeEnabled();
      expect(getDislikeButton()).toBeEnabled();
    });

    it('records a like, confirms it to the reader and prevents a second reaction', async () => {
      const service = createServiceWithComment();
      const react = jest.spyOn(service, 'react');
      const announce = jest.fn();
      renderFooter({ service, announce });

      await userEvent.click(getLikeButton());

      expect(
        await screen.findByRole('button', { name: translations.liked(3) }),
      ).toHaveAttribute('aria-disabled', 'true');
      expect(announce).toHaveBeenCalledWith(translations.liked(3));
      expect(react).toHaveBeenCalledWith({
        commentId: 'comment-1',
        reactionType: 'like',
      });

      await userEvent.click(getDislikeButton());

      expect(react).toHaveBeenCalledTimes(1);
    });

    it('records a dislike and confirms it to the reader', async () => {
      const service = createServiceWithComment();
      const announce = jest.fn();
      renderFooter({ service, announce });

      await userEvent.click(getDislikeButton());

      expect(
        await screen.findByRole('button', { name: translations.disliked(2) }),
      ).toHaveAttribute('aria-disabled', 'true');
      expect(announce).toHaveBeenCalledWith(translations.disliked(2));
    });

    it('reacts to a reply within the thread it belongs to', async () => {
      const reply = createTestReply();
      const service = createMockCommentsService({
        store: {
          comments: [createTestComment()],
          repliesByCommentId: { 'comment-1': [reply] },
        },
      });
      const react = jest.spyOn(service, 'react');
      renderWithComments(
        <CommentFooter
          post={reply}
          threadCommentId="comment-1"
          replyId="reply-1"
        />,
        { service },
      );

      await userEvent.click(getLikeButton(0));

      expect(
        await screen.findByRole('button', { name: translations.liked(1) }),
      ).toBeInTheDocument();
      expect(react).toHaveBeenCalledWith({
        commentId: 'reply-1',
        parentCommentId: 'comment-1',
        reactionType: 'like',
      });
    });

    it('asks signed out readers to sign in instead of reacting', async () => {
      const service = createServiceWithComment();
      const react = jest.spyOn(service, 'react');
      renderFooter({ service, participation: SIGNED_OUT_PARTICIPATION });

      await userEvent.click(getLikeButton());

      expect(screen.getByText(translations.reactionSignIn)).toBeInTheDocument();
      expect(
        screen.getByRole('link', { name: translations.signIn }),
      ).toHaveAttribute('href', 'https://example.com/signin');
      expect(
        screen.getByRole('link', { name: translations.register }),
      ).toHaveAttribute('href', 'https://example.com/register');
      expect(react).not.toHaveBeenCalled();

      await userEvent.click(
        screen.getByRole('button', { name: translations.close }),
      );

      expect(
        screen.queryByText(translations.reactionSignIn),
      ).not.toBeInTheDocument();
    });

    it('does not allow reactions when participation is read only', () => {
      renderFooter({ participation: READ_ONLY_PARTICIPATION });

      expect(getReplyButton()).toBeDisabled();
      expect(getLikeButton()).toBeDisabled();
      expect(getDislikeButton()).toBeDisabled();
    });

    it('hides the dislike button when negative reactions are not allowed', () => {
      renderFooter({ forum: { allowNegativeReactions: false } });

      expect(getLikeButton()).toBeInTheDocument();
      expect(
        screen.queryByRole('button', { name: translations.dislike(1) }),
      ).not.toBeInTheDocument();
    });

    it('explains that a reader can only react once and lets them try again', async () => {
      const service = {
        ...createServiceWithComment(),
        react: jest
          .fn()
          .mockRejectedValue(
            new CommentsServiceError({ errorCode: 'DUPLICATE_REACTION' }),
          ),
      };
      renderFooter({ service });

      await userEvent.click(getLikeButton());

      expect(
        await screen.findByText(translations.duplicateReactionTitle),
      ).toBeInTheDocument();
      expect(
        screen.getByText(translations.duplicateReactionMessage),
      ).toBeInTheDocument();
      expect(getLikeButton()).not.toHaveAttribute('aria-disabled');
    });

    it('shows a generic message when a reaction fails unexpectedly', async () => {
      const service = {
        ...createServiceWithComment(),
        react: jest.fn().mockRejectedValue(new Error('Network failure')),
      };
      renderFooter({ service });

      await userEvent.click(getLikeButton());

      expect(
        await screen.findByText(translations.reactionErrorTitle),
      ).toBeInTheDocument();
      expect(
        screen.getByText(translations.reactionErrorMessage),
      ).toBeInTheDocument();
    });
  });

  describe('replying', () => {
    it('opens a focused reply box for signed in readers and closes it again', async () => {
      renderFooter();

      expect(getReplyButton()).toHaveAttribute('aria-expanded', 'false');

      await userEvent.click(getReplyButton());

      expect(getReplyButton()).toHaveAttribute('aria-expanded', 'true');
      expect(
        screen.getByRole('textbox', {
          name: translations.yourReplyTo('Alex Morgan'),
        }),
      ).toHaveFocus();

      await userEvent.click(getReplyButton());

      expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    });

    it('closes the reply box when the reader cancels', async () => {
      renderFooter();
      await userEvent.click(getReplyButton());

      await userEvent.type(screen.getByRole('textbox'), 'Never mind');
      await userEvent.click(
        screen.getByRole('button', { name: translations.cancelLabel }),
      );

      expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    });

    it('asks signed out readers to sign in instead of showing a reply box', async () => {
      renderFooter({ participation: SIGNED_OUT_PARTICIPATION });

      await userEvent.click(getReplyButton());

      expect(screen.getByText(translations.signInPrompt)).toBeInTheDocument();
      expect(
        screen.getByRole('link', { name: translations.signIn }),
      ).toHaveAttribute('href', 'https://example.com/signin');
      expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    });

    it('passes the posted reply to onReplyPosted', async () => {
      const onReplyPosted = jest.fn();
      renderFooter({ onReplyPosted });
      await userEvent.click(getReplyButton());

      await userEvent.type(screen.getByRole('textbox'), 'I agree');
      await userEvent.click(
        screen.getByRole('button', { name: translations.postLabel }),
      );

      await waitFor(() =>
        expect(onReplyPosted).toHaveBeenCalledWith({
          id: 'mock-post-1',
          text: 'I agree',
          dateCreated: expect.any(String),
          parentCommentId: 'comment-1',
        }),
      );
    });
  });

  describe('comment links', () => {
    it('offers a link to report the comment', async () => {
      renderFooter();
      const linksButton = screen.getByRole('button', {
        name: translations.showCommentLinks,
      });

      expect(linksButton).toHaveAttribute('aria-expanded', 'false');

      await userEvent.click(linksButton);

      expect(linksButton).toHaveAttribute('aria-expanded', 'true');
      expect(
        screen.getByRole('link', { name: /^Report Comment/ }),
      ).toHaveAttribute('href', '/moderation/reports/reporting-comment-1');
    });

    it('does not offer comment links for notable authors', () => {
      renderFooter({
        post: createTestComment({
          author: {
            userId: 'notable-1',
            displayName: 'BBC Editor',
            isNotable: true,
          },
        }),
      });

      expect(
        screen.queryByRole('button', { name: translations.showCommentLinks }),
      ).not.toBeInTheDocument();
    });
  });
});
