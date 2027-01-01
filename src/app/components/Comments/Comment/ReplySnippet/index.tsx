import { useState } from 'react';
import { useCommentsTranslations } from '../../translations';
import { cleanString, getSubstringOfWords } from '../../helpers';
import styles from './index.module.scss';

const SNIPPET_MAX_LENGTH = 50;

type ReplySnippetProps = {
  authorName: string;
  text: string;
};

const ReplySnippet = ({ authorName, text }: ReplySnippetProps) => {
  const { replyTo, replyingToLabel } = useCommentsTranslations();
  const [isExpanded, setIsExpanded] = useState(false);
  const fullText = cleanString(text);
  const snippet = getSubstringOfWords(fullText, SNIPPET_MAX_LENGTH);

  return (
    <div className={styles.container}>
      <div className={styles.row}>
        <span className={styles.recipient} aria-hidden="true">
          {replyTo(authorName)}
        </span>
        <button
          type="button"
          className={styles.toggle}
          aria-label={replyingToLabel(authorName, snippet)}
          aria-expanded={isExpanded}
          onClick={() => setIsExpanded(current => !current)}
        >
          &quot;{snippet}&quot;
        </button>
      </div>
      {isExpanded && <p className={styles.fullText}>{fullText}</p>}
    </div>
  );
};

export default ReplySnippet;
