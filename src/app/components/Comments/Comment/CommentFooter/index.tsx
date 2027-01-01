import { useState } from 'react';
import VisuallyHiddenText from '#app/components/VisuallyHiddenText';
import {
  EllipsisVerticalIcon,
  FilledThumbsDownIcon,
  FilledThumbsUpIcon,
  ThumbsDownIcon,
  ThumbsUpIcon,
} from '#app/components/icons';
import Button from '../../Button';
import CommentBox, { PostedDetails } from '../../CommentBox';
import { useComments } from '../../context';
import { createOptimisticPost } from '../../helpers';
import useReactions from '../../hooks/useReactions';
import Notice from '../../Notice';
import SignInPrompt from '../../SignInPrompt';
import { OptimisticPost, Post } from '../../types';
import ReactionButton from './ReactionButton';
import styles from './index.module.scss';

type Drawer = 'reply' | 'report';

type CommentFooterProps = {
  post: Post;
  threadCommentId: string;
  replyId?: string;
  onReplyPosted?: (reply: OptimisticPost) => void;
};

const CommentFooter = ({
  post,
  threadCommentId,
  replyId,
  onReplyPosted,
}: CommentFooterProps) => {
  const { forum, participation, translations } = useComments();
  const [openDrawer, setOpenDrawer] = useState<Drawer | null>(null);
  const {
    likes,
    dislikes,
    reaction,
    pendingReaction,
    feedback,
    react,
    dismissFeedback,
  } = useReactions({
    post,
    parentCommentId: replyId ? threadCommentId : undefined,
  });

  const authorName = post.author.displayName ?? '';
  const isReadOnly = participation.mode === 'readOnly';
  const isReactionInactive = Boolean(reaction || pendingReaction);

  const toggleDrawer = (drawer: Drawer) =>
    setOpenDrawer(current => (current === drawer ? null : drawer));

  const handleReplyPosted = ({ result, text }: PostedDetails) =>
    onReplyPosted?.(
      createOptimisticPost({
        result,
        text,
        parentCommentId: threadCommentId,
      }),
    );

  return (
    <div className={styles.footer}>
      <div className={styles.actions}>
        <Button
          aria-label={translations.replyLabel(authorName)}
          aria-expanded={openDrawer === 'reply'}
          disabled={isReadOnly}
          onClick={() => toggleDrawer('reply')}
        >
          {translations.reply}
        </Button>
        <ReactionButton
          label={
            reaction === 'like'
              ? translations.liked(likes)
              : translations.like(likes)
          }
          count={likes}
          icon={reaction === 'like' ? <FilledThumbsUpIcon /> : <ThumbsUpIcon />}
          isLoading={pendingReaction === 'like'}
          isInactive={isReactionInactive}
          isReadOnly={isReadOnly}
          onClick={() => react('like')}
        />
        {forum.allowNegativeReactions && (
          <ReactionButton
            label={
              reaction === 'dislike'
                ? translations.disliked(dislikes)
                : translations.dislike(dislikes)
            }
            count={dislikes}
            icon={
              reaction === 'dislike' ? (
                <FilledThumbsDownIcon />
              ) : (
                <ThumbsDownIcon />
              )
            }
            isLoading={pendingReaction === 'dislike'}
            isInactive={isReactionInactive}
            isReadOnly={isReadOnly}
            onClick={() => react('dislike')}
          />
        )}
        {!post.author.isNotable && (
          <Button
            className={styles.linksButton}
            aria-label={translations.showCommentLinks}
            aria-expanded={openDrawer === 'report'}
            endIcon={<EllipsisVerticalIcon />}
            onClick={() => toggleDrawer('report')}
          />
        )}
      </div>
      <div aria-live="assertive">
        {feedback && (
          <div className={styles.drawer}>
            {feedback.type === 'signIn' ? (
              <SignInPrompt message={translations.reactionSignIn} />
            ) : (
              <Notice
                variant="error"
                title={feedback.title}
                message={feedback.message}
              />
            )}
            <Button onClick={dismissFeedback}>{translations.close}</Button>
          </div>
        )}
      </div>
      {openDrawer === 'reply' && (
        <div className={styles.drawer}>
          {participation.mode === 'ready' ? (
            <CommentBox
              commentId={threadCommentId}
              replyId={replyId}
              label={translations.yourReplyTo(authorName)}
              autoFocus
              onPosted={handleReplyPosted}
              onCancel={() => setOpenDrawer(null)}
            />
          ) : (
            <SignInPrompt />
          )}
        </div>
      )}
      {openDrawer === 'report' && (
        <div className={styles.drawer}>
          <a
            className={styles.link}
            href={`/moderation/reports/${post.reportingId}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            {translations.reportComment}
            <VisuallyHiddenText> {translations.opensNewTab}</VisuallyHiddenText>
          </a>
        </div>
      )}
    </div>
  );
};

export default CommentFooter;
