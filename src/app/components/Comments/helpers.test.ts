import CommentsServiceError from './services/CommentsServiceError';
import translations from './translations';
import { IdentityState } from './types';
import {
  addCommentsAnchorToReturnUrl,
  cleanString,
  createOptimisticPost,
  formatCommentDate,
  getAvatarLetter,
  getParticipationMode,
  getPostErrorMessage,
  getReactionErrorMessage,
  getSubstringOfWords,
  mergeReplies,
} from './helpers';
import { createTestReply } from './testFixtures';

describe('Comments helpers', () => {
  describe('getAvatarLetter', () => {
    it.each([
      ['alex', 'A'],
      ['@bob', 'B'],
      ['مريم', 'U'],
      ['  ', 'U'],
      [undefined, 'U'],
      [null, 'U'],
    ])('returns the letter for %p', (name, expected) => {
      expect(getAvatarLetter(name)).toBe(expected);
    });
  });

  describe('cleanString', () => {
    it('strips tags and collapses whitespace', () => {
      expect(cleanString('<p>Hello&nbsp;<strong>world</strong></p>')).toBe(
        'Hello world',
      );
    });

    it('returns an empty string for missing text', () => {
      expect(cleanString(undefined)).toBe('');
    });
  });

  describe('getSubstringOfWords', () => {
    it('returns short text untouched', () => {
      expect(getSubstringOfWords('short', 10)).toBe('short');
    });

    it('cuts at the last whole word', () => {
      expect(getSubstringOfWords('one two three four', 9)).toBe('one two');
    });

    it('hard cuts a single unbroken word', () => {
      expect(getSubstringOfWords('abcdefghijkl', 5)).toBe('abcde');
    });
  });

  describe('formatCommentDate', () => {
    const now = new Date('2024-03-10T12:00:00Z');

    it('shows only the time for comments posted today', () => {
      expect(formatCommentDate({ isoDate: '2024-03-10T09:05:00Z', now })).toBe(
        '09:05',
      );
    });

    it('adds the day and month for earlier days this year', () => {
      expect(formatCommentDate({ isoDate: '2024-01-05T14:30:00Z', now })).toBe(
        '14:30 5 January',
      );
    });

    it('adds the year for comments from previous years', () => {
      expect(formatCommentDate({ isoDate: '2023-12-31T23:59:00Z', now })).toBe(
        '23:59 31 December 2023',
      );
    });

    it('formats in the supplied timezone', () => {
      expect(
        formatCommentDate({
          isoDate: '2024-03-10T23:30:00Z',
          timezone: 'Asia/Tehran',
          now,
        }),
      ).toBe('03:00 11 March');
    });

    it('returns an empty string for an invalid date', () => {
      expect(formatCommentDate({ isoDate: 'not a date', now })).toBe('');
    });
  });

  describe('addCommentsAnchorToReturnUrl', () => {
    const signInUrl =
      'https://account.bbc.com/signin?lang=es&ptrt=https%3A%2F%2Fwww.bbc.com%2Fmundo%2Farticles%2Fabc';

    it('returns undefined when there is no url', () => {
      expect(addCommentsAnchorToReturnUrl(undefined)).toBeUndefined();
    });

    it('points the return url at the comments anchor', () => {
      const result = new URL(addCommentsAnchorToReturnUrl(signInUrl) ?? '');

      expect(result.searchParams.get('ptrt')).toBe(
        'https://www.bbc.com/mundo/articles/abc#comments',
      );
      expect(result.searchParams.get('lang')).toBe('es');
    });

    it('replaces an existing anchor', () => {
      const url = `https://account.bbc.com/signin?ptrt=${encodeURIComponent(
        'https://www.bbc.com/mundo/articles/abc#other',
      )}`;
      const result = new URL(addCommentsAnchorToReturnUrl(url) ?? '');

      expect(result.searchParams.get('ptrt')).toBe(
        'https://www.bbc.com/mundo/articles/abc#comments',
      );
    });

    it('leaves urls without a return url alone', () => {
      const url = 'https://account.bbc.com/signin?lang=es';

      expect(addCommentsAnchorToReturnUrl(url)).toBe(url);
    });

    it('leaves malformed urls alone', () => {
      expect(addCommentsAnchorToReturnUrl('not a url')).toBe('not a url');
    });
  });

  describe('mergeReplies', () => {
    it('appends only replies that are not already present', () => {
      const first = createTestReply({ id: 'reply-1' });
      const second = createTestReply({ id: 'reply-2' });
      const third = createTestReply({ id: 'reply-3' });

      expect(mergeReplies([first, second], [second, third])).toEqual([
        first,
        second,
        third,
      ]);
    });
  });

  describe('createOptimisticPost', () => {
    it('uses the creation date from the response', () => {
      expect(
        createOptimisticPost({
          result: { id: 'post-1', dateCreated: '2024-03-10T09:05:00Z' },
          text: 'Hello',
          parentCommentId: 'comment-1',
        }),
      ).toEqual({
        id: 'post-1',
        text: 'Hello',
        dateCreated: '2024-03-10T09:05:00Z',
        parentCommentId: 'comment-1',
      });
    });

    it('falls back to the current time', () => {
      const { dateCreated } = createOptimisticPost({
        result: { id: 'post-1' },
        text: 'Hello',
      });

      expect(Number.isNaN(Date.parse(dateCreated))).toBe(false);
    });
  });

  describe('getParticipationMode', () => {
    const readyIdentity: IdentityState = { status: 'ready', userId: 'user-1' };
    const signedInParams = {
      isIdctaAvailable: true,
      isSignedIn: true,
      isForumClosed: false,
      identity: readyIdentity,
    };

    it.each([
      {
        description: 'readOnly when the account service is unavailable',
        params: { ...signedInParams, isIdctaAvailable: false },
        expected: 'readOnly',
      },
      {
        description: 'readOnly when the forum is closed',
        params: { ...signedInParams, isForumClosed: true },
        expected: 'readOnly',
      },
      {
        description: 'signedOut when the user is not signed in',
        params: {
          ...signedInParams,
          isSignedIn: false,
          identity: { status: 'idle' } as IdentityState,
        },
        expected: 'signedOut',
      },
      {
        description: 'ready when the signed in user identity is known',
        params: signedInParams,
        expected: 'ready',
      },
      {
        description: 'readOnly when the signed in user is banned',
        params: {
          ...signedInParams,
          identity: { status: 'banned' } as IdentityState,
        },
        expected: 'readOnly',
      },
      {
        description: 'readOnly while the signed in user identity is loading',
        params: {
          ...signedInParams,
          identity: { status: 'loading' } as IdentityState,
        },
        expected: 'readOnly',
      },
    ])('is $description', ({ params, expected }) => {
      expect(getParticipationMode(params)).toBe(expected);
    });
  });

  describe('getPostErrorMessage', () => {
    it('maps known error codes to messages', () => {
      expect(
        getPostErrorMessage(
          new CommentsServiceError({ errorCode: 'PROFANITY_FOUND' }),
          translations,
        ),
      ).toBe(translations.profanity);
    });

    it('falls back to a generic message', () => {
      expect(getPostErrorMessage(new Error('boom'), translations)).toBe(
        translations.postError,
      );
    });
  });

  describe('getReactionErrorMessage', () => {
    it('explains duplicate reactions', () => {
      expect(
        getReactionErrorMessage(
          new CommentsServiceError({ errorCode: 'DUPLICATE_REACTION' }),
          translations,
        ),
      ).toEqual({
        title: translations.duplicateReactionTitle,
        message: translations.duplicateReactionMessage,
      });
    });

    it('falls back to a generic message', () => {
      expect(getReactionErrorMessage(new Error('boom'), translations)).toEqual({
        title: translations.reactionErrorTitle,
        message: translations.reactionErrorMessage,
      });
    });
  });
});
