import userEvent from '@testing-library/user-event';
import { screen } from '#app/components/react-testing-library-with-providers';
import { MOCK_USER_ID } from '../services/mock/fixtures';
import { createTestComment, createTestReply } from '../testFixtures';
import renderWithComments from '../testHelpers';
import translations from '../translations';
import Comment from '.';

describe('Comment', () => {
  describe('published comment', () => {
    it('shows who wrote the comment, what they said and how readers can respond', () => {
      renderWithComments(<Comment post={createTestComment()} />);

      expect(
        screen.getByRole('heading', {
          level: 3,
          name: /^Comment by Alex Morgan/,
        }),
      ).toBeInTheDocument();
      expect(screen.getByText('A comment')).toBeInTheDocument();
      expect(
        screen.getByRole('button', {
          name: translations.replyLabel('Alex Morgan'),
        }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole('button', { name: translations.like(2) }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole('button', { name: translations.dislike(1) }),
      ).toBeInTheDocument();
    });

    it('includes the author description in the heading when they have one', () => {
      renderWithComments(
        <Comment
          post={createTestComment({
            author: {
              userId: 'notable-1',
              displayName: 'BBC Editor',
              description: 'BBC News',
              isNotable: true,
            },
          })}
        />,
      );

      expect(
        screen.getByRole('heading', {
          level: 3,
          name: /^Comment by BBC Editor BBC News at/,
        }),
      ).toBeInTheDocument();
    });

    it('highlights the avatar of the signed in reader', () => {
      renderWithComments(
        <Comment
          post={createTestComment({
            author: { userId: MOCK_USER_ID, displayName: 'Local reader' },
          })}
        />,
      );

      expect(screen.getByText('L')).toHaveClass('currentUser');
    });

    it('does not highlight the avatar of other readers', () => {
      renderWithComments(<Comment post={createTestComment()} />);

      expect(screen.getByText('A')).not.toHaveClass('currentUser');
    });
  });

  describe('reply', () => {
    it('is headed as a reply and summarises the comment it responds to', () => {
      renderWithComments(
        <Comment
          post={createTestReply()}
          parentComment={createTestComment({ totalReplies: 1 })}
        />,
      );

      expect(
        screen.getByRole('heading', {
          level: 4,
          name: /^Reply by Sam Okafor/,
        }),
      ).toBeInTheDocument();
      expect(screen.getByText('A reply')).toBeInTheDocument();
      expect(
        screen.getByRole('button', {
          name: 'replying to Alex Morgan A comment',
        }),
      ).toBeInTheDocument();
    });

    it('prefers the reply it is responding to over the parent comment', () => {
      renderWithComments(
        <Comment
          post={createTestReply({
            replyTo: { authorName: 'Priya Nair', text: '<p>Earlier reply</p>' },
          })}
          parentComment={createTestComment({ totalReplies: 2 })}
        />,
      );

      expect(
        screen.getByRole('button', {
          name: 'replying to Priya Nair Earlier reply',
        }),
      ).toBeInTheDocument();
    });

    it('shows the whole text being replied to when the summary is expanded', async () => {
      renderWithComments(
        <Comment
          post={createTestReply()}
          parentComment={createTestComment({ totalReplies: 1 })}
        />,
      );
      const summary = screen.getByRole('button', {
        name: 'replying to Alex Morgan A comment',
      });

      expect(summary).toHaveAttribute('aria-expanded', 'false');
      expect(screen.queryByText('A comment')).not.toBeInTheDocument();

      await userEvent.click(summary);

      expect(summary).toHaveAttribute('aria-expanded', 'true');
      expect(screen.getByText('A comment')).toBeInTheDocument();
    });

    it('does not show a summary when there is nothing to reply to', () => {
      renderWithComments(<Comment post={createTestReply()} />);

      expect(
        screen.queryByRole('button', { name: /^replying to/ }),
      ).not.toBeInTheDocument();
    });
  });

  describe('removed comment', () => {
    it('hides the comment behind a toggle', () => {
      renderWithComments(
        <Comment post={createTestComment({ status: 'fail' })} />,
      );

      expect(
        screen.getByRole('button', { name: translations.showRemovedComment }),
      ).toHaveAttribute('aria-expanded', 'false');
      expect(screen.queryByText('A comment')).not.toBeInTheDocument();
      expect(
        screen.queryByRole('button', { name: translations.like(2) }),
      ).not.toBeInTheDocument();
    });

    it('explains why it was removed when expanded', async () => {
      renderWithComments(
        <Comment post={createTestComment({ status: 'fail' })} />,
      );

      await userEvent.click(
        screen.getByRole('button', { name: translations.showRemovedComment }),
      );

      expect(
        screen.getByRole('button', { name: translations.hideRemovedComment }),
      ).toHaveAttribute('aria-expanded', 'true');
      expect(
        screen.getByText(translations.removedCommentExplanation),
      ).toBeInTheDocument();
      expect(
        screen.getByRole('heading', {
          level: 3,
          name: /^Comment by Alex Morgan/,
        }),
      ).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /^Explain/ })).toHaveAttribute(
        'href',
        'https://example.com/rules',
      );
      expect(screen.queryByText('A comment')).not.toBeInTheDocument();
    });

    it('can be collapsed again', async () => {
      renderWithComments(
        <Comment post={createTestComment({ status: 'fail' })} />,
      );

      await userEvent.click(
        screen.getByRole('button', { name: translations.showRemovedComment }),
      );
      await userEvent.click(
        screen.getByRole('button', { name: translations.hideRemovedComment }),
      );

      expect(
        screen.getByRole('button', { name: translations.showRemovedComment }),
      ).toHaveAttribute('aria-expanded', 'false');
      expect(
        screen.queryByText(translations.removedCommentExplanation),
      ).not.toBeInTheDocument();
    });

    it('marks removed replies as replies', async () => {
      renderWithComments(
        <Comment post={createTestReply({ status: 'fail' })} />,
      );

      await userEvent.click(
        screen.getByRole('button', { name: translations.showRemovedComment }),
      );

      expect(
        screen.getByRole('heading', {
          level: 4,
          name: /^Reply by Sam Okafor/,
        }),
      ).toBeInTheDocument();
    });
  });

  describe('comment being checked', () => {
    it('tells the reader the comment is being double checked instead of showing it', () => {
      renderWithComments(
        <Comment post={createTestComment({ status: 'refer' })} />,
      );

      expect(
        screen.getByRole('heading', {
          level: 3,
          name: /^Comment by Alex Morgan/,
        }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole('link', { name: /^double checking/ }),
      ).toHaveAttribute('href', 'https://example.com/rules');
      expect(screen.queryByText('A comment')).not.toBeInTheDocument();
      expect(
        screen.queryByRole('button', {
          name: translations.replyLabel('Alex Morgan'),
        }),
      ).not.toBeInTheDocument();
    });
  });

  describe('distress message', () => {
    it('shows the message in place of the reactions and reply controls', () => {
      renderWithComments(
        <Comment
          post={createTestComment({
            distressMessage: 'Support is available at example.com/help',
          })}
        />,
      );

      expect(
        screen.getByText('Support is available at example.com/help'),
      ).toBeInTheDocument();
      expect(screen.getByText('A comment')).toBeInTheDocument();
      expect(
        screen.queryByRole('button', { name: translations.like(2) }),
      ).not.toBeInTheDocument();
      expect(
        screen.queryByRole('button', {
          name: translations.replyLabel('Alex Morgan'),
        }),
      ).not.toBeInTheDocument();
    });
  });
});
