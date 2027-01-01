import isLocal from '#app/lib/utilities/isLocal';
import createCommentsService from '.';
import CommentsUnavailableError from './CommentsUnavailableError';

jest.mock('#app/lib/utilities/isLocal');

const mockIsLocal = isLocal as jest.Mock;

const forum = {
  assetId: 'ce4krqk1334o',
  optimoUrn: 'urn:bbc:optimo:asset:ce4krqk1334o',
};

describe('createCommentsService', () => {
  afterEach(() => {
    delete process.env.STORYBOOK;
  });

  it('serves mock comments when running locally', async () => {
    mockIsLocal.mockReturnValue(true);

    const { comments } = await createCommentsService(forum).getComments({
      sortOrder: 'NewestFirst',
    });

    expect(comments.length).toBeGreaterThan(0);
  });

  it('serves mock comments in Storybook', async () => {
    mockIsLocal.mockReturnValue(false);
    process.env.STORYBOOK = 'true';

    const { comments } = await createCommentsService(forum).getComments({
      sortOrder: 'NewestFirst',
    });

    expect(comments.length).toBeGreaterThan(0);
  });

  it('is unavailable everywhere else', async () => {
    mockIsLocal.mockReturnValue(false);
    const service = createCommentsService(forum);

    await expect(
      service.getComments({ sortOrder: 'NewestFirst' }),
    ).rejects.toBeInstanceOf(CommentsUnavailableError);
    await expect(
      service.postComment({ text: 'Hello', createForum: false }),
    ).rejects.toBeInstanceOf(CommentsUnavailableError);
  });
});
