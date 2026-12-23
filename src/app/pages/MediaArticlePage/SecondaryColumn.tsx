import { use } from 'react';
import { Article } from '#app/models/types/optimo';
import OnwardJourneyPlaceholder from '#app/components/OnwardJourneyPlaceholder/lazy';
import { useOnwardJourneyRequest } from '#app/contexts/ArticleOnwardJourneysContext';
import { RequestContext } from '#app/contexts/RequestContext';
import useToggle from '#app/hooks/useToggle';
import { getArticleId } from '#app/routes/utils/constructPageFetchUrl';
import isAmpArticleOnwardJourneyEnabled from '#app/utilities/isAmpArticleOnwardJourneyEnabled';
import isLiteArticleOnwardJourneyEnabled from '#app/utilities/isLiteArticleOnwardJourneyEnabled';
import LiteOnwardJourney from '#app/pages/ArticlePage/LiteOnwardJourneys';
import AmpLatestMedia from './AmpLatestMedia';
import LatestMediaSection from './PagePromoSections/LatestMediaSection';
import styles from './MediaArticlePage.styles';

const SecondaryColumn = ({ pageData }: { pageData: Article }) => {
  const latestMediaContent = pageData?.secondaryColumn?.latestMedia;
  const { isAmp, isApp, isLite, pathname } = use(RequestContext);
  const { enabled } = useToggle('clientSideOjs');
  const onwardJourneyContext = useOnwardJourneyRequest();
  const useAmpOnwardJourneys = isAmpArticleOnwardJourneyEnabled({
    enabled,
    isAmp,
    isApp,
    isLite,
    pathname,
    articleType: pageData?.metadata?.type,
  });
  const articleId = pathname ? getArticleId(pathname) : undefined;
  const useLiteOnwardJourneys = isLiteArticleOnwardJourneyEnabled({
    enabled,
    isAmp,
    isApp,
    isLite,
    pathname,
    articleType: pageData?.metadata?.type,
  });

  if (
    !latestMediaContent &&
    !onwardJourneyContext?.isEnabled &&
    !useAmpOnwardJourneys &&
    !useLiteOnwardJourneys
  )
    return null;

  return (
    <div css={styles.secondaryColumn}>
      {useAmpOnwardJourneys && articleId && (
        <AmpLatestMedia articleId={articleId} />
      )}
      {useLiteOnwardJourneys && articleId && (
        <LiteOnwardJourney kind="latestMedia" articleId={articleId} />
      )}
      {!useAmpOnwardJourneys &&
        !useLiteOnwardJourneys &&
        latestMediaContent && (
          <div
            data-testid="latest-media"
            css={styles.responsiveComponentWrapper}
          >
            <LatestMediaSection content={latestMediaContent} />
          </div>
        )}
      {!useAmpOnwardJourneys &&
        !useLiteOnwardJourneys &&
        !latestMediaContent && (
          <OnwardJourneyPlaceholder onwardJourney="latestMedia" />
        )}
    </div>
  );
};

export default SecondaryColumn;
