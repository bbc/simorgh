import clsx from 'clsx';
import { useState } from 'react';
import { ChevronDownIcon } from '#app/components/icons';
import VisuallyHiddenText from '#app/components/VisuallyHiddenText';
import CommentHeader from '../../CommentHeader';
import { useComments } from '../../context';
import { getPostHeadingId } from '../../ids';
import styles from './index.module.scss';

type RemovedCommentProps = {
  postId: string;
  authorName: string;
  authorDescription?: string | null;
  date: string;
  isReply: boolean;
};

const RemovedComment = ({
  postId,
  authorName,
  authorDescription,
  date,
  isReply,
}: RemovedCommentProps) => {
  const { forum, translations } = useComments();
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className={styles.container}>
      <button
        id={getPostHeadingId(postId)}
        type="button"
        className={styles.toggle}
        aria-expanded={isExpanded}
        aria-label={
          isExpanded
            ? translations.hideRemovedComment
            : translations.showRemovedComment
        }
        onClick={() => setIsExpanded(current => !current)}
      >
        {translations.removedComment}
        <ChevronDownIcon
          className={clsx(styles.chevron, isExpanded && styles.expanded)}
        />
      </button>
      {isExpanded && (
        <div className={styles.panel}>
          <CommentHeader
            name={authorName}
            description={authorDescription}
            date={date}
            isReply={isReply}
          />
          <p className={styles.explanation}>
            {translations.removedCommentExplanation}{' '}
            <a
              className={styles.link}
              href={forum.rulesUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              {translations.explain}
              <VisuallyHiddenText>
                {' '}
                {translations.opensNewTab}
              </VisuallyHiddenText>
            </a>
          </p>
        </div>
      )}
    </div>
  );
};

export default RemovedComment;
