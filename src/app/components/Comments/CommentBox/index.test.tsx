import userEvent from '@testing-library/user-event';
import { screen } from '#app/components/react-testing-library-with-providers';
import createMockCommentsService from '../services/mock';
import renderWithComments from '../testHelpers';
import translations from '../translations';
import CommentBox from '.';

const getTextbox = (name = translations.commentPlaceholder) =>
  screen.getByRole('textbox', { name });
const getPostButton = () =>
  screen.getByRole('button', { name: translations.postLabel });

const typeAndPost = async (text: string) => {
  await userEvent.type(getTextbox(), text);
  await userEvent.click(getPostButton());
};

describe('CommentBox', () => {
  it('only shows the textbox until some text has been entered', () => {
    renderWithComments(<CommentBox />);

    expect(getTextbox()).toHaveAttribute(
      'placeholder',
      translations.commentPlaceholder,
    );
    expect(
      screen.queryByRole('button', { name: translations.postLabel }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: translations.cancelLabel }),
    ).not.toBeInTheDocument();
  });

  it('shows the post and cancel actions and the characters remaining once text is entered', async () => {
    renderWithComments(<CommentBox />);

    await userEvent.type(getTextbox(), 'Hello');

    expect(getPostButton()).toBeEnabled();
    expect(
      screen.getByRole('button', { name: translations.cancelLabel }),
    ).toBeInTheDocument();
    expect(screen.getByText('295/300')).toBeInTheDocument();
  });

  it('does not allow whitespace on its own to be posted', async () => {
    renderWithComments(<CommentBox />);

    await userEvent.type(getTextbox(), '   ');

    expect(getPostButton()).toBeDisabled();
  });

  it('does not allow posting over the character limit', async () => {
    renderWithComments(<CommentBox />, { forum: { commentTextLimit: 5 } });

    await userEvent.type(getTextbox(), 'Too long');

    expect(getPostButton()).toBeDisabled();
    expect(screen.getByText('-3/5')).toBeInTheDocument();
    expect(screen.getByText(translations.charLimitReached)).toBeInTheDocument();
  });

  it('posts the trimmed comment, clears the textbox and confirms it was submitted', async () => {
    const service = createMockCommentsService();
    const postComment = jest.spyOn(service, 'postComment');
    const onPosted = jest.fn();
    renderWithComments(<CommentBox onPosted={onPosted} />, { service });

    await typeAndPost('  A thoughtful comment  ');

    expect(
      await screen.findByText(translations.commentSuccess),
    ).toBeInTheDocument();
    expect(postComment).toHaveBeenCalledWith({
      text: 'A thoughtful comment',
      createForum: false,
    });
    expect(getTextbox()).toHaveValue('');
    expect(getTextbox()).toHaveFocus();
    expect(onPosted).toHaveBeenCalledWith({
      result: { id: 'mock-post-1', dateCreated: expect.any(String) },
      text: 'A thoughtful comment',
    });
  });

  it('asks the service to create the forum when the forum does not exist yet', async () => {
    const service = createMockCommentsService();
    const postComment = jest.spyOn(service, 'postComment');
    renderWithComments(<CommentBox />, {
      service,
      forum: { createForum: true },
    });

    await typeAndPost('First comment');

    expect(
      await screen.findByText(translations.commentSuccess),
    ).toBeInTheDocument();
    expect(postComment).toHaveBeenCalledWith({
      text: 'First comment',
      createForum: true,
    });
  });

  it('tells the reader a comment will be checked before posting in a pre-moderated forum', async () => {
    renderWithComments(<CommentBox />, { forum: { isPreModerated: true } });

    await typeAndPost('Please check this');

    expect(
      await screen.findByText(translations.commentSuccessPreModerated),
    ).toBeInTheDocument();
  });

  it('shows the reason a comment was rejected and keeps what was typed', async () => {
    const onPosted = jest.fn();
    renderWithComments(<CommentBox onPosted={onPosted} />);

    await typeAndPost('This is profanity');

    expect(await screen.findByText(translations.profanity)).toBeInTheDocument();
    expect(getTextbox()).toHaveValue('This is profanity');
    expect(onPosted).not.toHaveBeenCalled();
  });

  it('shows a generic message when posting fails unexpectedly', async () => {
    const service = {
      ...createMockCommentsService(),
      postComment: jest.fn().mockRejectedValue(new Error('Network failure')),
    };
    renderWithComments(<CommentBox />, { service });

    await typeAndPost('A comment that cannot be posted');

    expect(await screen.findByText(translations.postError)).toBeInTheDocument();
    expect(getTextbox()).toHaveValue('A comment that cannot be posted');
  });

  it('clears the error once the reader edits their comment', async () => {
    renderWithComments(<CommentBox />);
    await typeAndPost('This is profanity');
    expect(await screen.findByText(translations.profanity)).toBeInTheDocument();

    await userEvent.type(getTextbox(), '!');

    expect(screen.queryByText(translations.profanity)).not.toBeInTheDocument();
  });

  it('locks the textbox and ignores further presses while a comment is being posted', async () => {
    const service = {
      ...createMockCommentsService(),
      postComment: jest.fn().mockReturnValue(new Promise(jest.fn())),
    };
    renderWithComments(<CommentBox />, { service });

    await typeAndPost('A slow comment');
    await userEvent.click(getPostButton());

    expect(getTextbox()).toHaveAttribute('readonly');
    expect(getPostButton()).toHaveAttribute('aria-disabled', 'true');
    expect(service.postComment).toHaveBeenCalledTimes(1);
  });

  it('clears the textbox and calls onCancel when cancelled', async () => {
    const onCancel = jest.fn();
    renderWithComments(<CommentBox onCancel={onCancel} />);

    await userEvent.type(getTextbox(), 'A draft');
    await userEvent.click(
      screen.getByRole('button', { name: translations.cancelLabel }),
    );

    expect(getTextbox()).toHaveValue('');
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(
      screen.queryByRole('button', { name: translations.postLabel }),
    ).not.toBeInTheDocument();
  });

  it('posts a reply to the comment thread when given a comment id', async () => {
    const service = createMockCommentsService();
    const postReply = jest.spyOn(service, 'postReply');
    renderWithComments(
      <CommentBox
        commentId="comment-1"
        replyId="reply-1"
        label="Your reply to Sam Okafor"
      />,
      { service },
    );
    const textbox = getTextbox('Your reply to Sam Okafor');

    expect(textbox).toHaveAttribute(
      'placeholder',
      translations.replyPlaceholder,
    );

    await userEvent.type(textbox, 'Good point');
    await userEvent.click(getPostButton());

    expect(
      await screen.findByText(translations.commentSuccess),
    ).toBeInTheDocument();
    expect(postReply).toHaveBeenCalledWith({
      text: 'Good point',
      commentId: 'comment-1',
      replyId: 'reply-1',
    });
  });

  it('focuses the textbox when autoFocus is set', () => {
    renderWithComments(<CommentBox autoFocus />);

    expect(getTextbox()).toHaveFocus();
  });
});
