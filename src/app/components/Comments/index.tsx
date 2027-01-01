import { use, useMemo } from 'react';
import { CommentsIcon } from '#app/components/icons';
import VisuallyHiddenText from '#app/components/VisuallyHiddenText';
import { AccountContext } from '#app/contexts/AccountContext';
import { ServiceContext } from '#app/contexts/ServiceContext';
import AsyncButton from './AsyncButton';
import BackToTop from './BackToTop';
import CommentsHeader from './CommentsHeader';
import CommentThread from './CommentThread';
import { COMMENTS_LANGUAGE, DEFAULT_SORT_ORDER } from './constants';
import { CommentsContextValue, CommentsProvider } from './context';
import { addCommentsAnchorToReturnUrl } from './helpers';
import useCommentsController from './hooks/useCommentsController';
import { SECTION_HEADING_ID } from './ids';
import MoreComments from './MoreComments';
import NewCommentsButton from './NewCommentsButton';
import Notice from './Notice';
import OptimisticComment from './OptimisticComment';
import createCommentsService from './services';
import CommentsUnavailableError from './services/CommentsUnavailableError';
import { useCommentsTranslations } from './translations';
import { CommentsService, ForumParams } from './types';
import styles from './index.module.scss';

type CommentsProps = {
  forum: ForumParams;
  service?: CommentsService;
};

const Comments = ({
  forum: { assetId, optimoUrn, canonicalUrl },
  service: serviceOverride,
}: CommentsProps) => {
  const translations = useCommentsTranslations();
  const { timezone } = use(ServiceContext);
  const { isIdctaAvailable, isSignedIn, signInUrl, registerUrl } =
    use(AccountContext);

  const service = useMemo(
    () =>
      serviceOverride ??
      createCommentsService({ assetId, optimoUrn, canonicalUrl }),
    [serviceOverride, assetId, optimoUrn, canonicalUrl],
  );

  const {
    state,
    request,
    run,
    announcement,
    announce,
    participation,
    actions,
  } = useCommentsController({
    service,
    translations,
    isIdctaAvailable: Boolean(isIdctaAvailable),
    isSignedIn: Boolean(isSignedIn),
    signInUrl: addCommentsAnchorToReturnUrl(signInUrl),
    registerUrl: addCommentsAnchorToReturnUrl(registerUrl),
  });

  const contextValue = useMemo<CommentsContextValue | null>(
    () =>
      state.forum
        ? {
            service,
            translations,
            forum: state.forum,
            timezone,
            participation,
            request,
            run,
            announce,
          }
        : null,
    [
      service,
      translations,
      state.forum,
      timezone,
      participation,
      request,
      run,
      announce,
    ],
  );

  const isInitialDataRequest =
    request.status !== 'idle' && request.type === 'initialData';
  const isUnavailable =
    request.status === 'error' &&
    request.type === 'initialData' &&
    request.error instanceof CommentsUnavailableError;
  const isViewCommentsLoading =
    state.isRevealRequested &&
    isInitialDataRequest &&
    request.status === 'loading';
  const hasViewCommentsError =
    state.isRevealRequested &&
    isInitialDataRequest &&
    request.status === 'error';
  const hasLoadedComments = state.hasLoaded && state.totalCommentsCount > 0;
  const isRevealed = state.isRevealed && contextValue !== null;

  return (
    <section
      className={styles.comments}
      lang={COMMENTS_LANGUAGE}
      dir="ltr"
      aria-label={isRevealed ? undefined : translations.heading}
      aria-labelledby={isRevealed ? SECTION_HEADING_ID : undefined}
    >
      {isRevealed && (
        <CommentsProvider value={contextValue}>
          <CommentsHeader
            totalCommentsCount={state.totalCommentsCount}
            sortOrder={state.sortOrder}
            onSortChange={actions.changeSort}
            onCommentPosted={actions.addOptimisticComment}
          />
          {state.newCommentsAvailable &&
            state.sortOrder === DEFAULT_SORT_ORDER && (
              <NewCommentsButton onClick={actions.loadNewComments} />
            )}
          <div key={state.listVersion} className={styles.list}>
            {state.optimisticComments.map(comment => (
              <OptimisticComment key={comment.id} post={comment} />
            ))}
            {state.comments.map(comment => (
              <CommentThread key={comment.id} comment={comment} />
            ))}
          </div>
          {state.canLoadMore && (
            <MoreComments onClick={actions.loadMoreComments} />
          )}
          {state.comments.length > 0 && <BackToTop />}
        </CommentsProvider>
      )}
      {!isRevealed && isUnavailable && (
        <Notice
          variant="warning"
          title={translations.unavailableTitle}
          message={translations.unavailableMessage}
        />
      )}
      {!isRevealed && !isUnavailable && (
        <AsyncButton
          id="view-comments"
          label={
            hasLoadedComments
              ? translations.viewCommentsWithCount(state.totalCommentsCount)
              : translations.viewComments
          }
          ariaLabel={
            hasLoadedComments
              ? translations.viewCommentsLabel(state.totalCommentsCount)
              : undefined
          }
          icon={<CommentsIcon />}
          isLoading={isViewCommentsLoading}
          isSlow={isViewCommentsLoading && request.isSlow}
          errorTitle={
            hasViewCommentsError ? translations.loadingCommentsError : undefined
          }
          onClick={actions.reveal}
        />
      )}
      <VisuallyHiddenText as="div" aria-live="assertive" aria-atomic="true">
        {announcement}
      </VisuallyHiddenText>
    </section>
  );
};

export default Comments;
