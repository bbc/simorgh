import { ReactNode } from 'react';
import VisuallyHiddenText from '#app/components/VisuallyHiddenText';
import { useCommentsTranslations } from '../translations';
import styles from './index.module.scss';

type CommentHeaderProps = {
  name: string;
  date: string;
  id?: string;
  description?: string | null;
  isReply?: boolean;
  avatar?: ReactNode;
};

const CommentHeader = ({
  name,
  date,
  id,
  description,
  isReply = false,
  avatar,
}: CommentHeaderProps) => {
  const { commentBy, replyBy } = useCommentsTranslations();
  const getLabel = isReply ? replyBy : commentBy;

  return (
    <div className={styles.header}>
      {avatar}
      <div
        id={id}
        role="heading"
        aria-level={isReply ? 4 : 3}
        tabIndex={-1}
        className={styles.details}
      >
        <VisuallyHiddenText>
          {getLabel(name, description ?? '', date)}
        </VisuallyHiddenText>
        <span className={styles.name} aria-hidden="true">
          {name}
        </span>
        {description && (
          <span className={styles.secondary} aria-hidden="true">
            {description}
          </span>
        )}
        <span className={styles.secondary} aria-hidden="true">
          {date}
        </span>
      </div>
    </div>
  );
};

export default CommentHeader;
