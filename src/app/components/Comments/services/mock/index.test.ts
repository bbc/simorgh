import createMockCommentsService from '.';

const NEWEST_COMMENT_ID = 'mock-comment-1';
const OLDEST_COMMENT_ID = 'mock-comment-23';
const COMMENT_WITH_MANY_REPLIES_ID = 'mock-comment-4';

describe('createMockCommentsService', () => {
  describe('reading comments', () => {
    it('pages through every comment, newest first', async () => {
      const service = createMockCommentsService();

      const firstPage = await service.getComments({ sortOrder: 'NewestFirst' });
      const secondPage = await service.getComments({
        sortOrder: 'NewestFirst',
        nextToken: firstPage.nextToken,
      });
      const lastPage = await service.getComments({
        sortOrder: 'NewestFirst',
        nextToken: secondPage.nextToken,
      });

      expect(firstPage.comments[0].id).toBe(NEWEST_COMMENT_ID);
      expect(firstPage).toMatchObject({
        canLoadMore: true,
        totalCommentsCount: 23,
      });
      expect(firstPage.comments).toHaveLength(10);
      expect(secondPage.comments).toHaveLength(10);
      expect(lastPage.comments).toHaveLength(3);
      expect(lastPage).toMatchObject({ canLoadMore: false, nextToken: null });
    });

    it('sorts oldest first', async () => {
      const { comments } = await createMockCommentsService().getComments({
        sortOrder: 'OldestFirst',
      });

      expect(comments[0].id).toBe(OLDEST_COMMENT_ID);
    });

    it('returns the first reply of each comment alongside the total', async () => {
      const { comments } = await createMockCommentsService().getComments({
        sortOrder: 'NewestFirst',
        pageSize: 23,
      });
      const comment = comments.find(
        ({ id }) => id === COMMENT_WITH_MANY_REPLIES_ID,
      );

      expect(comment?.totalReplies).toBe(14);
      expect(comment?.replies).toHaveLength(1);
    });

    it('pages through replies', async () => {
      const service = createMockCommentsService();

      const firstPage = await service.getReplies({
        commentId: COMMENT_WITH_MANY_REPLIES_ID,
        pageSize: 10,
      });
      const secondPage = await service.getReplies({
        commentId: COMMENT_WITH_MANY_REPLIES_ID,
        nextToken: firstPage.nextToken,
        pageSize: 10,
      });

      expect(firstPage.replies).toHaveLength(10);
      expect(firstPage.nextToken).toBe('10');
      expect(secondPage.replies).toHaveLength(4);
      expect(secondPage.nextToken).toBeNull();
    });

    it('returns the configured user identity', async () => {
      const service = createMockCommentsService({
        userIdentity: { id: 'someone', isBanned: false },
      });

      expect(await service.getUserIdentity()).toEqual({
        id: 'someone',
        isBanned: false,
      });
    });
  });

  describe('posting', () => {
    it('publishes a comment that passes moderation', async () => {
      const service = createMockCommentsService();

      const { id } = await service.postComment({
        text: 'A <b>fine</b> comment',
        createForum: false,
      });
      const { comments, totalCommentsCount } = await service.getComments({
        sortOrder: 'NewestFirst',
      });

      expect(totalCommentsCount).toBe(24);
      expect(comments[0]).toMatchObject({
        id,
        text: '<p>A &lt;b&gt;fine&lt;/b&gt; comment</p>',
      });
      expect(await service.getCommentStatus(id)).toBe('PASS');
    });

    it.each([
      ['fail', 'FAIL'],
      ['pending', 'PENDING'],
    ])(
      'holds back a comment containing "%s" with the status %s',
      async (text, status) => {
        const service = createMockCommentsService();

        const { id } = await service.postComment({ text, createForum: false });
        const { totalCommentsCount } = await service.getComments({
          sortOrder: 'NewestFirst',
        });

        expect(totalCommentsCount).toBe(23);
        expect(await service.getCommentStatus(id)).toBe(status);
      },
    );

    it('holds back every comment in a pre-moderated forum', async () => {
      const service = createMockCommentsService({
        forum: { isPreModerated: true },
      });

      const { id } = await service.postComment({
        text: 'Hello',
        createForum: false,
      });

      expect(await service.getCommentStatus(id)).toBe('PENDING');
    });

    it('reports an unknown status as unmoderated', async () => {
      expect(
        await createMockCommentsService().getCommentStatus('missing'),
      ).toBe('UNMODERATED');
    });

    it.each([
      ['an empty comment', ' ', 'VALIDATION_ERROR'],
      ['rude words', 'what a profanity', 'PROFANITY_FOUND'],
    ])('rejects %s', async (_, text, errorCode) => {
      await expect(
        createMockCommentsService().postComment({ text, createForum: false }),
      ).rejects.toMatchObject({ errorCode });
    });

    it('rejects the same text posted twice in a row', async () => {
      const service = createMockCommentsService();
      await service.postComment({ text: 'Hello', createForum: false });

      await expect(
        service.postComment({ text: 'Hello', createForum: false }),
      ).rejects.toMatchObject({ errorCode: 'DUPLICATE_SUBMISSION' });
    });

    it('rejects posts to a closed forum', async () => {
      const service = createMockCommentsService({ forum: { isClosed: true } });

      await expect(
        service.postComment({ text: 'Hello', createForum: false }),
      ).rejects.toMatchObject({ errorCode: 'RESOURCE_CLOSED' });
    });

    it('publishes replies and links them to the reply they answer', async () => {
      const service = createMockCommentsService();
      const [{ id: replyId }] = (
        await service.getReplies({
          commentId: COMMENT_WITH_MANY_REPLIES_ID,
          pageSize: 1,
        })
      ).replies;

      await service.postReply({
        text: 'Replying',
        commentId: COMMENT_WITH_MANY_REPLIES_ID,
        replyId,
      });
      const { replies } = await service.getReplies({
        commentId: COMMENT_WITH_MANY_REPLIES_ID,
        pageSize: 20,
      });

      expect(replies).toHaveLength(15);
      expect(replies[14]).toMatchObject({
        commentId: COMMENT_WITH_MANY_REPLIES_ID,
        replyTo: { authorName: 'Alex Morgan' },
      });
    });
  });

  describe('reacting', () => {
    it('adds to the matching rating', async () => {
      const service = createMockCommentsService();
      const getRating = async () =>
        (await service.getComments({ sortOrder: 'NewestFirst' })).comments[0]
          .rating;
      const before = await getRating();

      await service.react({
        commentId: NEWEST_COMMENT_ID,
        reactionType: 'dislike',
      });

      expect(await getRating()).toEqual({
        ...before,
        negative: before.negative + 1,
      });
    });

    it('only accepts one reaction per post', async () => {
      const service = createMockCommentsService();
      await service.react({
        commentId: NEWEST_COMMENT_ID,
        reactionType: 'like',
      });

      await expect(
        service.react({ commentId: NEWEST_COMMENT_ID, reactionType: 'like' }),
      ).rejects.toMatchObject({ errorCode: 'DUPLICATE_REACTION' });
    });

    it('rejects reactions to posts that do not exist', async () => {
      await expect(
        createMockCommentsService().react({
          commentId: 'missing',
          reactionType: 'like',
        }),
      ).rejects.toMatchObject({ errorCode: 'NOT_FOUND', statusCode: 404 });
    });
  });

  describe('new comments', () => {
    it('simulates a single incoming comment when asked to', async () => {
      const service = createMockCommentsService({
        simulateIncomingComment: true,
      });

      expect(await service.getNewCommentsCount(23)).toBe(1);
      expect(await service.getNewCommentsCount(24)).toBe(0);

      const { comments } = await service.getNewerComments({
        newestCommentId: NEWEST_COMMENT_ID,
      });
      expect(comments.map(({ id }) => id)).toEqual(['mock-incoming-comment']);
    });

    it('reports nothing new by default', async () => {
      expect(await createMockCommentsService().getNewCommentsCount(23)).toBe(0);
    });
  });
});
