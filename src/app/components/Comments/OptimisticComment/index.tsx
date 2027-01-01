import { use } from 'react';
import { ServiceContext } from '#app/contexts/ServiceContext';
import Avatar from '../Avatar';
import CommentHeader from '../CommentHeader';
import { useComments } from '../context';
import { formatCommentDate } from '../helpers';
import useModerationStatus from '../hooks/useModerationStatus';
import { getPostHeadingId } from '../ids';
import Notice from '../Notice';
import PostContainer from '../PostContainer';
import { CommentsTranslations } from '../translations';
import { OptimisticPost, OptimisticPostStatus } from '../types';
import styles from './index.module.scss';

const MAX_STATUS_CHECKS = { comment: 1, reply: 2 };

const getStatusNotice = (
  status: OptimisticPostStatus,
  translations: CommentsTranslations,
) => {
  switch (status) {
    case 'WAITING':
      return { variant: 'loading', title: translations.statusWaiting } as const;
    case 'PASS':
      return { variant: 'success', title: translations.statusPass } as const;
    case 'FAIL':
      return { variant: 'error', title: translations.statusFail } as const;
    case 'PENDING':
      return { variant: 'info', title: translations.statusPending } as const;
    default:
      return null;
  }
};

type OptimisticCommentProps = {
  post: OptimisticPost;
  isReply?: boolean;
};

const OptimisticComment = ({
  post,
  isReply = false,
}: OptimisticCommentProps) => {
  const { service, timezone, translations } = useComments();
  const { lang, dir } = use(ServiceContext);
  const { id, text, dateCreated, parentCommentId } = post;

  const status = useModerationStatus({
    checkStatus: () =>
      isReply && parentCommentId
        ? service.getReplyStatus({ commentId: parentCommentId, replyId: id })
        : service.getCommentStatus(id),
    maxChecks: isReply ? MAX_STATUS_CHECKS.reply : MAX_STATUS_CHECKS.comment,
  });

  const notice = getStatusNotice(status, translations);

  return (
    <PostContainer>
      <CommentHeader
        id={getPostHeadingId(id)}
        name={translations.you}
        date={formatCommentDate({ isoDate: dateCreated, timezone })}
        isReply={isReply}
        avatar={<Avatar name={translations.you} isCurrentUser />}
      />
      <p className={styles.text} lang={lang} dir={dir}>
        {text}
      </p>
      <div aria-live="polite">{notice && <Notice {...notice} />}</div>
    </PostContainer>
  );
};

export default OptimisticComment;
