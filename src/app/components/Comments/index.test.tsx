import userEvent from '@testing-library/user-event';
import {
  render,
  screen,
  waitFor,
} from '#app/components/react-testing-library-with-providers';
import mockIdctaConfig from '#app/contexts/AccountContext/mocks';
import { IdctaConfig } from '#app/models/types/account';
import Comments from '.';
import CommentsUnavailableError from './services/CommentsUnavailableError';
import createMockCommentsService from './services/mock';
import { createPost, FixtureStore } from './services/mock/fixtures';
import translations from './translations';
import { CommentsService } from './types';

const FORUM = {
  assetId: 'ce4krqk1334o',
  optimoUrn: 'urn:bbc:optimo:asset:ce4krqk1334o',
  canonicalUrl: 'https://www.bbc.com/mundo/articles/ce4krqk1334o',
};

const SIGNED_IN_IDCTA_CONFIG: IdctaConfig = {
  ...mockIdctaConfig,
  initialIsSignedIn: true,
};

const createStore = (commentCount: number): FixtureStore => ({
  comments: Array.from({ length: commentCount }, (_, index) => {
    const number = index + 1;

    return createPost({
      id: `comment-${number}`,
      text: `<p>Comment number ${number}</p>`,
      author: { userId: `reader-${number}`, displayName: `Reader ${number}` },
      createdAt: new Date(Date.UTC(2024, 0, 1, 0, number)),
    });
  }),
  repliesByCommentId: {},
});

type RenderCommentsOptions = {
  commentsService?: CommentsService;
  idctaConfig?: IdctaConfig | null;
};

const renderComments = ({
  commentsService = createMockCommentsService({ store: createStore(12) }),
  idctaConfig = null,
}: RenderCommentsOptions = {}) =>
  render(<Comments forum={FORUM} service={commentsService} />, {
    service: 'mundo',
    idctaConfig,
  });

const viewComments = async () =>
  userEvent.click(
    await screen.findByRole('button', { name: /^View comments/ }),
  );

describe('Comments', () => {
  describe('before the comments are shown', () => {
    it('offers to view the comments along with how many there are', async () => {
      renderComments();

      expect(
        await screen.findByRole('button', { name: 'View comments 12' }),
      ).toBeInTheDocument();
      expect(screen.getByText('View comments | 12')).toBeInTheDocument();
    });

    it('does not show any comments until asked to', async () => {
      renderComments();

      await screen.findByRole('button', { name: 'View comments 12' });

      expect(screen.queryByText('Comment number 12')).not.toBeInTheDocument();
      expect(
        screen.queryByRole('heading', { name: translations.heading }),
      ).not.toBeInTheDocument();
    });

    it('explains that comments are unavailable when there is no comments service', async () => {
      renderComments({
        commentsService: {
          ...createMockCommentsService(),
          getComments: () => Promise.reject(new CommentsUnavailableError()),
        },
      });

      expect(
        await screen.findByText(translations.unavailableTitle),
      ).toBeInTheDocument();
      expect(
        screen.getByText(translations.unavailableMessage),
      ).toBeInTheDocument();
      expect(
        screen.queryByRole('button', { name: /^View comments/ }),
      ).not.toBeInTheDocument();
    });

    it('lets the user try again when the comments fail to load', async () => {
      const commentsService = createMockCommentsService({
        store: createStore(12),
      });
      const state = { shouldFail: true };

      renderComments({
        commentsService: {
          ...commentsService,
          getComments: params =>
            state.shouldFail
              ? Promise.reject(new Error('Network failure'))
              : commentsService.getComments(params),
        },
      });

      await viewComments();

      expect(
        await screen.findByText(translations.loadingCommentsError),
      ).toBeInTheDocument();
      expect(screen.getByText(translations.tryAgain)).toBeInTheDocument();

      state.shouldFail = false;
      await viewComments();

      expect(
        await screen.findByRole('heading', {
          level: 2,
          name: translations.heading,
        }),
      ).toBeInTheDocument();
      expect(screen.getByText('Comment number 12')).toBeInTheDocument();
    });
  });

  describe('after the comments are shown', () => {
    it('shows the comments and moves focus to the comments heading', async () => {
      renderComments();

      await viewComments();

      const heading = await screen.findByRole('heading', {
        level: 2,
        name: translations.heading,
      });

      await waitFor(() => expect(heading).toHaveFocus());
      expect(screen.getByText('12 comments')).toBeInTheDocument();
      expect(screen.getByText('Comment number 12')).toBeInTheDocument();
      expect(
        screen.queryByRole('button', { name: /^View comments/ }),
      ).not.toBeInTheDocument();
    });

    it('shows the next page of comments when more comments are requested', async () => {
      renderComments();

      await viewComments();

      expect(await screen.findByText('Comment number 12')).toBeInTheDocument();
      expect(screen.queryByText('Comment number 1')).not.toBeInTheDocument();

      await userEvent.click(
        screen.getByRole('button', { name: translations.moreComments }),
      );

      expect(await screen.findByText('Comment number 1')).toBeInTheDocument();
      expect(
        screen.queryByRole('button', { name: translations.moreComments }),
      ).not.toBeInTheDocument();
    });

    it('shows the oldest comments first when the sort order is changed', async () => {
      renderComments();

      await viewComments();
      await screen.findByText('Comment number 12');

      await userEvent.selectOptions(
        screen.getByLabelText(translations.sortLabel),
        'OldestFirst',
      );

      expect(await screen.findByText('Comment number 1')).toBeInTheDocument();
      expect(screen.queryByText('Comment number 12')).not.toBeInTheDocument();
    });
  });

  describe('participation', () => {
    it('only lets the user read comments when sign in is not available', async () => {
      renderComments({ idctaConfig: null });

      await viewComments();

      expect(await screen.findByText('12 comments')).toBeInTheDocument();
      expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
      expect(screen.queryByText(translations.title)).not.toBeInTheDocument();
      expect(
        screen.queryByText(translations.signInPrompt),
      ).not.toBeInTheDocument();
      expect(
        screen.getAllByRole('button', { name: /^Reply to/ })[0],
      ).toBeDisabled();
    });

    it('invites signed out users to sign in or register and to return to the comments', async () => {
      renderComments({ idctaConfig: mockIdctaConfig });

      await viewComments();

      expect(await screen.findByText(translations.title)).toBeInTheDocument();
      expect(screen.getByText(translations.signInPrompt)).toBeInTheDocument();
      expect(screen.queryByRole('textbox')).not.toBeInTheDocument();

      const signInLink = screen.getByRole('link', {
        name: translations.signIn,
      });
      const returnUrl = new URL(
        signInLink.getAttribute('href') as string,
      ).searchParams.get('ptrt');

      expect(signInLink.getAttribute('href')).toContain(
        'https://example.com/signin',
      );
      expect(returnUrl).toMatch(/#comments$/);
      expect(
        screen.getByRole('link', { name: translations.register }),
      ).toHaveAttribute(
        'href',
        expect.stringContaining('https://example.com/register'),
      );
    });

    it('lets a signed in user post a comment', async () => {
      renderComments({ idctaConfig: SIGNED_IN_IDCTA_CONFIG });

      await viewComments();

      const commentBox = await screen.findByRole('textbox', {
        name: translations.commentPlaceholder,
      });

      expect(screen.getByText(translations.signedIn)).toBeInTheDocument();

      await userEvent.type(commentBox, 'A brand new comment');
      await userEvent.click(
        screen.getByRole('button', { name: translations.postLabel }),
      );

      expect(
        await screen.findByText(translations.commentSuccess),
      ).toBeInTheDocument();
      expect(
        screen.getByText('A brand new comment', { selector: 'p' }),
      ).toBeInTheDocument();
      expect(screen.getByText(translations.statusWaiting)).toBeInTheDocument();
      expect(commentBox).toHaveValue('');
    });
  });
});
