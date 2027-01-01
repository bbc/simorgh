import VisuallyHiddenText from '#app/components/VisuallyHiddenText';
import CommentBox, { PostedDetails } from '../CommentBox';
import { useComments } from '../context';
import { createOptimisticPost } from '../helpers';
import { SECTION_HEADING_ID } from '../ids';
import Notice from '../Notice';
import SignInPrompt from '../SignInPrompt';
import SortSelect from '../SortSelect';
import { OptimisticPost, SortOrder } from '../types';
import styles from './index.module.scss';

const HouseRules = () => {
  const { forum, translations } = useComments();
  const {
    rulesPrefix,
    rulesModeratedPrefix,
    rulesModerated,
    rulesAnd,
    rulesMustFollow,
  } = translations;

  const rulesIntroduction = forum.isPreModerated
    ? `${rulesPrefix} ${rulesModeratedPrefix} ${rulesModerated} ${rulesAnd} ${rulesMustFollow}`
    : `${rulesPrefix} ${rulesMustFollow}`;

  return (
    <p className={styles.rules}>
      {rulesIntroduction}{' '}
      <a
        className={styles.link}
        href={forum.rulesUrl}
        target="_blank"
        rel="noopener noreferrer"
      >
        {translations.rulesHouseRules}
        <VisuallyHiddenText> {translations.opensNewTab}</VisuallyHiddenText>
      </a>
      .
    </p>
  );
};

type CommentsHeaderProps = {
  totalCommentsCount: number;
  sortOrder: SortOrder;
  onSortChange: (sortOrder: SortOrder) => Promise<boolean>;
  onCommentPosted: (comment: OptimisticPost) => void;
};

const CommentsHeader = ({
  totalCommentsCount,
  sortOrder,
  onSortChange,
  onCommentPosted,
}: CommentsHeaderProps) => {
  const { forum, participation, translations } = useComments();
  const { mode, isIdctaAvailable, isSignedIn, identity } = participation;
  const canJoinConversation = isIdctaAvailable && !forum.isClosed;

  const handleCommentPosted = ({ result, text }: PostedDetails) =>
    onCommentPosted(createOptimisticPost({ result, text }));

  return (
    <div className={styles.header}>
      <h2 id={SECTION_HEADING_ID} tabIndex={-1} className={styles.heading}>
        {translations.heading}
      </h2>
      {canJoinConversation && (
        <h2 className={styles.title}>{translations.title}</h2>
      )}
      <div role="alert">
        {identity.status === 'error' && (
          <Notice
            variant="error"
            title={translations.accountErrorTitle}
            message={translations.accountErrorMessage}
          />
        )}
      </div>
      {forum.isClosed && (
        <p className={styles.text}>{translations.commentsClosed}</p>
      )}
      {canJoinConversation && !isSignedIn && <SignInPrompt />}
      {canJoinConversation && isSignedIn && (
        <p className={styles.text}>{translations.signedIn}</p>
      )}
      {canJoinConversation && identity.status === 'banned' && (
        <p className={styles.text}>{translations.userBanned}</p>
      )}
      {mode === 'ready' && <CommentBox onPosted={handleCommentPosted} />}
      {canJoinConversation && <HouseRules />}
      <div className={styles.summary}>
        <p className={styles.count}>
          {translations.commentCount(totalCommentsCount)}
        </p>
        {forum.allowSorting && totalCommentsCount > 0 && (
          <SortSelect sortOrder={sortOrder} onSortChange={onSortChange} />
        )}
      </div>
    </div>
  );
};

export default CommentsHeader;
