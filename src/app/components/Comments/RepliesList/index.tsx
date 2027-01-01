import { useEffect, useRef, useState } from 'react';
import { ChevronDownIcon, ReloadIcon } from '#app/components/icons';
import AsyncButton from '../AsyncButton';
import Comment from '../Comment';
import { PAGE_SIZES } from '../constants';
import { useComments, useRequestStatus } from '../context';
import { focusElement, mergeReplies } from '../helpers';
import { getPostHeadingId } from '../ids';
import OptimisticComment from '../OptimisticComment';
import { CommentData, OptimisticPost, RepliesPage } from '../types';
import styles from './index.module.scss';

type RepliesListProps = {
  comment: CommentData;
  optimisticReplies: OptimisticPost[];
  onReplyPosted: (reply: OptimisticPost) => void;
};

const RepliesList = ({
  comment,
  optimisticReplies,
  onReplyPosted,
}: RepliesListProps) => {
  const { service, forum, translations, request, run, announce } =
    useComments();
  const [replies, setReplies] = useState(comment.replies);
  const [nextToken, setNextToken] = useState<string | null>(null);
  const pendingFocusReplyIdRef = useRef<string>(undefined);

  const moreRepliesStatus = useRequestStatus({
    type: 'nextPageOfReplies',
    key: comment.id,
  });
  const newRepliesStatus = useRequestStatus({
    type: 'newReplies',
    key: comment.id,
  });

  useEffect(() => {
    if (!pendingFocusReplyIdRef.current) return;

    focusElement({
      elementId: getPostHeadingId(pendingFocusReplyIdRef.current),
      preventScroll: true,
    });
    pendingFocusReplyIdRef.current = undefined;
  }, [replies]);

  const isBusy = request.status === 'loading';
  const moreRepliesCount = Math.max(0, comment.totalReplies - replies.length);
  const canCheckForNewReplies =
    moreRepliesCount === 0 &&
    replies.length > 1 &&
    comment.status !== 'fail' &&
    !forum.isClosed;

  const loadedReplyIds = new Set(replies.map(({ id }) => id));
  const unloadedOptimisticReplies = optimisticReplies.filter(
    ({ id }) => !loadedReplyIds.has(id),
  );

  const addLoadedReplies = ({ replies: incomingReplies }: RepliesPage) => {
    const newReplies = incomingReplies.filter(
      ({ id }) => !loadedReplyIds.has(id),
    );

    if (newReplies.length === 0) {
      announce(translations.noMoreReplies);
      return;
    }

    pendingFocusReplyIdRef.current = newReplies[0].id;
    setReplies(current => mergeReplies(current, incomingReplies));
  };

  const loadMoreReplies = () =>
    run({
      type: 'nextPageOfReplies',
      key: comment.id,
      request: () =>
        service.getReplies({
          commentId: comment.id,
          nextToken,
          pageSize: nextToken ? PAGE_SIZES.replies : PAGE_SIZES.firstReplies,
        }),
      onSuccess: page => {
        setNextToken(page.nextToken);
        addLoadedReplies(page);
      },
    });

  const checkForNewReplies = () =>
    run({
      type: 'newReplies',
      key: comment.id,
      request: () =>
        service.getNewReplies({
          commentId: comment.id,
          lastReplyId: replies[replies.length - 1].id,
          pageSize: PAGE_SIZES.replies,
        }),
      onSuccess: addLoadedReplies,
    });

  if (replies.length === 0 && unloadedOptimisticReplies.length === 0) {
    return null;
  }

  return (
    <div className={styles.container}>
      {replies.map(reply => (
        <Comment
          key={reply.id}
          post={reply}
          parentComment={comment}
          onReplyPosted={onReplyPosted}
        />
      ))}
      {unloadedOptimisticReplies.map(reply => (
        <OptimisticComment key={reply.id} post={reply} isReply />
      ))}
      {moreRepliesCount > 0 && (
        <div className={styles.loader}>
          <AsyncButton
            id={`more-replies-${comment.id}`}
            label={`${translations.moreReplies} (${moreRepliesCount})`}
            icon={<ChevronDownIcon />}
            isLoading={moreRepliesStatus.isLoading}
            isSlow={moreRepliesStatus.isSlow}
            isDisabled={isBusy}
            errorTitle={
              moreRepliesStatus.hasError
                ? translations.loadingRepliesError
                : undefined
            }
            onClick={loadMoreReplies}
          />
        </div>
      )}
      {canCheckForNewReplies && (
        <div className={styles.loader}>
          <AsyncButton
            id={`check-replies-${comment.id}`}
            label={translations.checkForNewReplies}
            icon={<ReloadIcon />}
            isLoading={newRepliesStatus.isLoading}
            isSlow={newRepliesStatus.isSlow}
            isDisabled={isBusy}
            errorTitle={
              newRepliesStatus.hasError
                ? translations.checkingRepliesError
                : undefined
            }
            onClick={checkForNewReplies}
          />
        </div>
      )}
    </div>
  );
};

export default RepliesList;
