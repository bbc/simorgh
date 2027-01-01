import { use } from 'react';
import dynamic from 'next/dynamic';
import clsx from 'clsx';
import { COMMENTS_ANCHOR } from '#app/components/Comments/constants';
import useNearViewport from '#app/hooks/useNearViewport';
import useToggle from '#hooks/useToggle';
import { RequestContext } from '#contexts/RequestContext';
import { Article } from '#app/models/types/optimo';
import styles from './index.module.scss';

const NEAR_VIEWPORT_ROOT_MARGIN = '400px 0px';

const Comments = dynamic(
  () => import(/* webpackChunkName: "comments" */ '#app/components/Comments'),
  { ssr: false, loading: () => null },
);

type ArticleCommentsProps = {
  pageData: Article;
  isCollapsed?: boolean;
};

const getAssetId = (optimoUrn: string) => optimoUrn.split(':').pop() ?? '';

const ArticleComments = ({
  pageData,
  isCollapsed = false,
}: ArticleCommentsProps) => {
  const { enabled: isCommentsToggleEnabled } = useToggle('comments');
  const { isAmp, isApp, isLite } = use(RequestContext);
  const isNearViewport = useNearViewport({
    elementId: COMMENTS_ANCHOR,
    rootMargin: NEAR_VIEWPORT_ROOT_MARGIN,
  });

  const { metadata } = pageData;
  const optimoUrn = metadata?.locators?.optimoUrn;
  const hasCommentsEnabledForArticle = Boolean(metadata?.includeComments);

  if (
    !isCommentsToggleEnabled ||
    !hasCommentsEnabledForArticle ||
    !optimoUrn ||
    isAmp ||
    isApp ||
    isLite
  ) {
    return null;
  }

  return (
    <div
      id={COMMENTS_ANCHOR}
      className={clsx(styles.container, isCollapsed && styles.collapsed)}
    >
      {isNearViewport && (
        <Comments
          forum={{
            assetId: getAssetId(optimoUrn),
            optimoUrn,
            canonicalUrl: metadata?.locators?.canonicalUrl,
          }}
        />
      )}
    </div>
  );
};

export default ArticleComments;
