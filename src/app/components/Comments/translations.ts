const translations = {
  heading: 'Comments',
  title: 'Join the conversation',
  commentsClosed: 'These comments are now closed.',
  accountErrorTitle: 'Sorry, there was a problem checking your account.',
  accountErrorMessage: 'Please refresh your browser and try again.',
  signedIn: "You're signed in",
  signInPrompt: 'Sign in to comment, reply and react',
  signIn: 'Sign in',
  register: 'Register',
  userBanned: "You're stopped from commenting on BBC products.",
  rulesPrefix: 'Comments',
  rulesModeratedPrefix: 'are',
  rulesModerated: 'moderated',
  rulesAnd: 'and',
  rulesMustFollow: 'must follow the',
  rulesHouseRules: 'house rules',
  opensNewTab: '(opens a new tab)',

  viewComments: 'View comments',
  viewCommentsWithCount: (count: number) => `View comments | ${count}`,
  viewCommentsLabel: (count: number) => {
    if (count === 1) return 'View 1 comment';
    if (count > 1) return `View comments ${count}`;
    return 'View comments';
  },
  moreComments: 'More comments',
  moreReplies: 'More replies',
  checkForNewReplies: 'Check for new replies',
  newComments: 'New comments',
  newCommentsLabel: 'Show new comments',
  backToTop: 'Back to top',
  commentCount: (count: number) => `${count} comment${count === 1 ? '' : 's'}`,

  slowRequestWarning: 'Sorry, this seems to be taking a while.',
  tryAgain: 'Please try again.',
  loadingCommentsError: 'There was a problem loading the comments.',
  loadingMoreCommentsError: 'There was a problem loading more comments.',
  loadingNewCommentsError: 'There was a problem loading new comments.',
  loadingRepliesError: 'There was a problem loading more replies.',
  checkingRepliesError: 'There was a problem checking for new replies.',
  unavailableTitle: 'Sorry, comments are temporarily unavailable',
  unavailableMessage: 'Please try again later',

  loadingNewComments: 'Loading new comments',
  newCommentsAvailable: 'There are new comments available',
  noMoreReplies: 'There are no more replies',
  sortLabel: 'Show',
  sortOptionLabel: (label: string) => `Showing ${label.toLowerCase()} comments`,
  sortAnnouncement: (label: string) =>
    `showing ${label.toLowerCase()} comments`,

  commentPlaceholder: 'Add your comment...',
  replyPlaceholder: 'Add your reply...',
  post: 'Post',
  postLabel: 'Post your comment',
  cancel: 'Cancel',
  cancelLabel: 'Clear your comment and cancel',
  charLimitReached: 'You have reached the character limit.',
  commentSuccess: 'Thanks, your comment has been submitted.',
  commentSuccessPreModerated:
    "Thanks. We'll check this as quickly as possible before posting.",
  duplicateSubmission:
    "This is a duplicate. We've already received this submission.",
  invalidText: "Comments can't contain invalid text. Try writing it again.",
  profanity: "Comments can't contain rude words. Try writing it again.",
  resourceClosed: 'Sorry, comments are now closed.',
  notAuthorised: 'Sorry, there was a problem. Please refresh the page.',
  postError: 'Sorry, there was a problem. Please try again later.',

  reply: 'Reply',
  replyLabel: (name: string) => `Reply to ${name}`,
  yourReplyTo: (name: string) => `Your reply to ${name}`,
  replyingToLabel: (name: string, snippet: string) =>
    `replying to ${name} ${snippet}`,
  replyTo: (name: string) => `to ${name}`,

  like: (count: number) => `Like comment. Number of likes: ${count}`,
  liked: (count: number) =>
    `You have liked this comment. Number of likes: ${count}`,
  dislike: (count: number) => `Dislike comment. Number of dislikes: ${count}`,
  disliked: (count: number) =>
    `You have disliked this comment. Number of dislikes: ${count}`,
  reactionSignIn: 'Sign in to your BBC account to do this.',
  reactionErrorTitle: 'Sorry, there was a problem',
  reactionErrorMessage: 'Please try again later.',
  duplicateReactionTitle: 'You can only react once.',
  duplicateReactionMessage: "You've already reacted to this post.",
  close: 'Close',

  showCommentLinks: 'Show comment links',
  reportComment: 'Report Comment',

  showRemovedComment: 'Show Removed Comment',
  hideRemovedComment: 'Hide Removed Comment',
  removedComment: 'Removed comment',
  removedCommentExplanation:
    'This comment was removed because it broke the rules.',
  explain: 'Explain',
  referredPrefix: "We're just",
  referredLink: 'double checking',
  referredSuffix: 'this comment.',

  commentBy: (name: string, description: string, date: string) =>
    `Comment by ${name} ${description} at ${date}`.replace(/\s+/g, ' '),
  replyBy: (name: string, description: string, date: string) =>
    `Reply by ${name} ${description} at ${date}`.replace(/\s+/g, ' '),
  you: 'You',

  statusWaiting: 'Your comment is waiting to be posted.',
  statusPass: 'Your comment has been posted successfully.',
  statusFail: 'Your comment has been removed because it broke the rules.',
  statusPending:
    "We're just double checking your comment. Please check back soon.",
};

export type CommentsTranslations = typeof translations;

export const useCommentsTranslations = (): CommentsTranslations => translations;

export default translations;
