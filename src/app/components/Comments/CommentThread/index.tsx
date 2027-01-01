import { useState } from 'react';
import Comment from '../Comment';
import RepliesList from '../RepliesList';
import { CommentData, OptimisticPost } from '../types';
import styles from './index.module.scss';

type CommentThreadProps = {
  comment: CommentData;
};

const CommentThread = ({ comment }: CommentThreadProps) => {
  const [optimisticReplies, setOptimisticReplies] = useState<OptimisticPost[]>(
    [],
  );

  const addOptimisticReply = (reply: OptimisticPost) =>
    setOptimisticReplies(current => [...current, reply]);

  return (
    <div className={styles.thread}>
      <Comment post={comment} onReplyPosted={addOptimisticReply} />
      <RepliesList
        comment={comment}
        optimisticReplies={optimisticReplies}
        onReplyPosted={addOptimisticReply}
      />
    </div>
  );
};

export default CommentThread;
