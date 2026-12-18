import { CommentAuthor, CommentData, ReplyData } from '../../types';

export const MOCK_USER_ID = 'mock-user';
export const MOCK_USER_NAME = 'Local reader';

export type StoredComment = Omit<CommentData, 'replies' | 'totalReplies'>;

export type FixtureStore = {
  comments: StoredComment[];
  repliesByCommentId: Record<string, ReplyData[]>;
};

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;

const AVATAR_URL = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96"><rect width="96" height="96" fill="#8a2be2"/><circle cx="48" cy="38" r="16" fill="#fff"/><rect x="20" y="60" width="56" height="30" rx="14" fill="#fff"/></svg>',
)}`;

const READERS: CommentAuthor[] = [
  { userId: 'reader-1', displayName: 'Alex Morgan' },
  { userId: 'reader-2', displayName: 'Sam Okafor' },
  { userId: 'reader-3', displayName: 'Priya Nair' },
  { userId: 'reader-4', displayName: 'Jo Lindqvist' },
  { userId: 'reader-5', displayName: 'Chris Delgado' },
];

const NOTABLE_AUTHOR: CommentAuthor = {
  userId: 'notable-1',
  displayName: 'BBC Editor',
  description: 'BBC News',
  isNotable: true,
};

const NON_LATIN_AUTHOR: CommentAuthor = {
  userId: 'reader-6',
  displayName: 'مريم',
  avatarUrl: AVATAR_URL,
};

const GENERIC_TEXTS = [
  'This is a really interesting perspective, thank you for covering it.',
  'I am not sure I agree with the conclusion, but the reporting is thorough.',
  'Does anyone know where I can read more about this?',
  'Well written. I hope there is a follow-up piece soon.',
  'I read this twice and still found something new the second time.',
  'The photographs alone make this worth reading.',
  'It would be useful to hear from people who live in the area.',
];

export const createPost = ({
  id,
  text,
  author,
  createdAt,
  positive = 0,
  negative = 0,
  status = 'pass',
  distressMessage = null,
}: {
  id: string;
  text: string;
  author: CommentAuthor;
  createdAt: Date;
  positive?: number;
  negative?: number;
  status?: StoredComment['status'];
  distressMessage?: string | null;
}): StoredComment => ({
  id,
  reportingId: `reporting-${id}`,
  text,
  dateCreated: createdAt.toISOString(),
  rating: { positive, negative },
  author,
  status,
  distressMessage,
});

const REMOVED_REPLY_NUMBER = 4;
const REFERRED_REPLY_NUMBER = 6;
const REPLY_TO_REPLY_NUMBER = 5;
const REPLIED_TO_NUMBER = 3;

const getFixtureReplyStatus = (number: number): StoredComment['status'] => {
  if (number === REMOVED_REPLY_NUMBER) return 'fail';

  return number === REFERRED_REPLY_NUMBER ? 'refer' : 'pass';
};

const createReplies = ({
  commentId,
  count,
  startedAt,
}: {
  commentId: string;
  count: number;
  startedAt: Date;
}): ReplyData[] =>
  Array.from({ length: count }, (_, index) => {
    const number = index + 1;

    return {
      ...createPost({
        id: `${commentId}-reply-${number}`,
        text: `<p>Reply ${number} in this conversation.</p>`,
        author: READERS[index % READERS.length],
        createdAt: new Date(startedAt.getTime() + number * MINUTE_MS),
        positive: number % 3,
        status: getFixtureReplyStatus(number),
      }),
      commentId,
      replyTo:
        number === REPLY_TO_REPLY_NUMBER
          ? {
              authorName:
                READERS[(REPLIED_TO_NUMBER - 1) % READERS.length].displayName,
              text: `<p>Reply ${REPLIED_TO_NUMBER} in this conversation.</p>`,
            }
          : null,
    };
  });

const createCommentsFixtures = (now: Date): StoredComment[] => {
  const hoursAgo = (hours: number) => new Date(now.getTime() - hours * HOUR_MS);

  const specialComments: StoredComment[] = [
    createPost({
      id: 'mock-comment-1',
      text: '<p>Great article, thanks for sharing.</p>',
      author: READERS[0],
      createdAt: new Date(now.getTime() - 2 * MINUTE_MS),
      positive: 3,
    }),
    createPost({
      id: 'mock-comment-2',
      text: '<p>Useful background here: <a href="https://www.bbc.com/news">BBC News</a><br>Worth a read.</p>',
      author: READERS[1],
      createdAt: hoursAgo(1),
      positive: 5,
      negative: 1,
    }),
    createPost({
      id: 'mock-comment-3',
      text: '<p>This comment was removed.</p>',
      author: READERS[2],
      createdAt: hoursAgo(2),
      status: 'fail',
    }),
    createPost({
      id: 'mock-comment-4',
      text: '<p>This conversation has lots of replies, so you can try loading more of them.</p>',
      author: READERS[3],
      createdAt: hoursAgo(3),
      positive: 8,
      negative: 1,
    }),
    createPost({
      id: 'mock-comment-5',
      text: '<p>This comment is being double checked.</p>',
      author: READERS[4],
      createdAt: hoursAgo(4),
      status: 'refer',
    }),
    createPost({
      id: 'mock-comment-6',
      text: '<p>I have been feeling very low lately.</p>',
      author: READERS[0],
      createdAt: hoursAgo(5),
      distressMessage:
        'If you are struggling, help is available. Please talk to someone you trust or contact a local support service.',
    }),
    createPost({
      id: 'mock-comment-7',
      text: '<p>Thank you all for taking part. Please keep the discussion respectful.</p>',
      author: NOTABLE_AUTHOR,
      createdAt: hoursAgo(6),
      positive: 25,
      negative: 2,
    }),
    createPost({
      id: 'mock-comment-8',
      text: 'Averyveryveryverylongwordwithoutanyspacesinitatalltotestthatthelayoutwrapsitproperlyinsidethecommentbodyonsmallscreens',
      author: READERS[1],
      createdAt: hoursAgo(7),
    }),
    createPost({
      id: 'mock-comment-9',
      text: '<p>Comments can come with an avatar image too.</p>',
      author: NON_LATIN_AUTHOR,
      createdAt: hoursAgo(8),
      positive: 2,
    }),
  ];

  const genericComments = Array.from({ length: 14 }, (_, index) =>
    createPost({
      id: `mock-comment-${index + 10}`,
      text: `<p>${GENERIC_TEXTS[index % GENERIC_TEXTS.length]}</p>`,
      author: READERS[index % READERS.length],
      createdAt: hoursAgo(9 + index * 3),
      positive: (index * 7) % 11,
      negative: index % 4,
    }),
  );

  return [...specialComments, ...genericComments].reverse();
};

const REPLY_COUNTS: Record<string, number> = {
  'mock-comment-2': 1,
  'mock-comment-4': 14,
  'mock-comment-7': 2,
  'mock-comment-10': 3,
  'mock-comment-13': 1,
};

export const createFixtureStore = (now = new Date()): FixtureStore => {
  const comments = createCommentsFixtures(now);

  const repliesByCommentId = Object.fromEntries(
    comments.map(({ id, dateCreated }) => [
      id,
      createReplies({
        commentId: id,
        count: REPLY_COUNTS[id] ?? 0,
        startedAt: new Date(dateCreated),
      }),
    ]),
  );

  return { comments, repliesByCommentId };
};
