import VisuallyHiddenText from '#app/components/VisuallyHiddenText';
import Avatar from '../Avatar';
import CommentBody from '../CommentBody';
import CommentHeader from '../CommentHeader';
import { useComments } from '../context';
import { formatCommentDate } from '../helpers';
import { getPostHeadingId } from '../ids';
import PostContainer from '../PostContainer';
import { CommentData, OptimisticPost, ReplyData } from '../types';
import CommentFooter from './CommentFooter';
import RemovedComment from './RemovedComment';
import ReplySnippet from './ReplySnippet';
import styles from './index.module.scss';

type CommentProps = {
  post: CommentData | ReplyData;
  parentComment?: CommentData;
  onReplyPosted?: (reply: OptimisticPost) => void;
};

const isReplyData = (post: CommentData | ReplyData): post is ReplyData =>
  'commentId' in post;

const Comment = ({ post, parentComment, onReplyPosted }: CommentProps) => {
  const { forum, participation, timezone, translations } = useComments();
  const isReply = isReplyData(post);
  const threadCommentId = isReply ? post.commentId : post.id;
  const replyId = isReply ? post.id : undefined;
  const authorName = post.author.displayName ?? '';
  const date = formatCommentDate({ isoDate: post.dateCreated, timezone });

  const isCurrentUser =
    participation.identity.status === 'ready' &&
    Boolean(post.author.userId) &&
    post.author.userId === participation.identity.userId;

  const replyTargetName =
    (isReply && post.replyTo?.authorName) ||
    (isReply && parentComment?.author.displayName) ||
    '';
  const replyTargetText =
    (isReply && post.replyTo?.text) || (isReply && parentComment?.text) || '';

  const header = (
    <CommentHeader
      id={getPostHeadingId(post.id)}
      name={authorName}
      description={post.author.description}
      date={date}
      isReply={isReply}
      avatar={
        <Avatar
          name={authorName}
          imageUrl={post.author.avatarUrl}
          isCurrentUser={isCurrentUser}
        />
      }
    />
  );

  if (post.status === 'fail') {
    return (
      <PostContainer>
        <RemovedComment
          postId={post.id}
          authorName={authorName}
          authorDescription={post.author.description}
          date={date}
          isReply={isReply}
        />
      </PostContainer>
    );
  }

  if (post.status === 'refer') {
    return (
      <PostContainer>
        {header}
        <p className={styles.notice}>
          {translations.referredPrefix}{' '}
          <a
            className={styles.link}
            href={forum.rulesUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            {translations.referredLink}
            <VisuallyHiddenText> {translations.opensNewTab}</VisuallyHiddenText>
          </a>{' '}
          {translations.referredSuffix}
        </p>
      </PostContainer>
    );
  }

  return (
    <PostContainer>
      {header}
      {replyTargetName && replyTargetText && (
        <ReplySnippet authorName={replyTargetName} text={replyTargetText} />
      )}
      <CommentBody html={post.text} />
      {post.distressMessage ? (
        <p className={styles.distressMessage}>{post.distressMessage}</p>
      ) : (
        <CommentFooter
          post={post}
          threadCommentId={threadCommentId}
          replyId={replyId}
          onReplyPosted={onReplyPosted}
        />
      )}
    </PostContainer>
  );
};

export default Comment;
