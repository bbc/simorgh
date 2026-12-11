import { use } from 'react';

import ErrorBoundary from '#app/components/ErrorBoundary';
import { RequestContext } from '#app/contexts/RequestContext';
import type { SaveArticlePageData } from '#app/lib/utilities/extractSaveArticleProps';
import parseRoute from '#app/routes/utils/parseRoute';
import { AccountContext } from '#contexts/AccountContext';
import styles from './index.module.scss';
import SaveArticleButtonAuthenticated from './SaveArticleButtonAuthenticated/lazy';
import SaveArticleButtonGuest from './SaveArticleButtonGuest';

export interface SaveArticleButtonProps {
  saveArticlePageData: SaveArticlePageData;
}

const SAVE_ARTICLE_BUTTON_ID = 'save-article-button';

const SaveArticleButton = (props: SaveArticleButtonProps) => {
  const { isArticlePersonalizationAvailable, isArticlePersonalizationEnabled } =
    use(AccountContext);

  const { pathname } = use(RequestContext);
  const { assetId: articleId } = parseRoute(pathname);

  const isSupportedArticleId =
    typeof articleId === 'string' &&
    articleId.length > 0 &&
    !articleId.includes('/');

  if (!isArticlePersonalizationAvailable || !isSupportedArticleId) return null;

  return (
    <ErrorBoundary componentName="SaveArticleButton">
      <noscript>
        <style>{`#${SAVE_ARTICLE_BUTTON_ID} { display: none; }`}</style>
      </noscript>
      <div className={styles.buttonWrapper} id={SAVE_ARTICLE_BUTTON_ID}>
        {isArticlePersonalizationEnabled ? (
          <SaveArticleButtonAuthenticated {...props} />
        ) : (
          <SaveArticleButtonGuest />
        )}
      </div>
    </ErrorBoundary>
  );
};

export default SaveArticleButton;
