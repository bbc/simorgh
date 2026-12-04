import { use, useCallback, useEffect, useState } from 'react';
import useOptimizelyVariation, {
  ExperimentType,
} from '#app/hooks/useOptimizelyVariation';
import useMediaQuery from '#app/hooks/useMediaQuery';
import { GROUP_4_MIN_WIDTH_BP } from '#app/components/ThemeProvider/mediaQueries';
import { RequestContext } from '#app/contexts/RequestContext';
import { ServiceContext } from '#app/contexts/ServiceContext';
import { TopStoryItem } from '#app/pages/ArticlePage/PagePromoSections/TopStoriesSection/types';
import { ARTICLE_PAGE, LIVE_PAGE } from '#app/routes/utils/pageTypes';
import isLive from '#lib/utilities/isLive';
import getLivePageBlock from './getLivePageBlock';
import { hasEnrolled } from './enrollment';
import {
  LIVE_PAGE_PROMO_EXPERIMENT_NAME,
  LIVE_PAGE_PROMO_EXPERIMENT_VARIANT,
} from './config';

const MOBILE_QUERY = `(min-width: ${GROUP_4_MIN_WIDTH_BP}rem)`;

const useShowLivePagePromoExperiment = (blocks: TopStoryItem[] = []) => {
  const { pageType, pathname } = use(RequestContext);
  const { service } = use(ServiceContext);
  const [isMobile, setIsMobile] = useState(false);
  const [enrolled, setEnrolled] = useState(false);
  const handleViewport = useCallback(
    (media: MediaQueryList | MediaQueryListEvent) => {
      setIsMobile(!media.matches);
    },
    [],
  );

  useMediaQuery(MOBILE_QUERY, handleViewport);

  useEffect(() => {
    setEnrolled(pageType === LIVE_PAGE && hasEnrolled());
  }, [pageType]);

  const eligibleArticle =
    pageType === ARTICLE_PAGE &&
    isMobile &&
    Boolean(getLivePageBlock(blocks, service));
  const experimentVariant = useOptimizelyVariation({
    // Temporary: an empty name disables the experiment on Live
    experimentName: isLive() ? '' : LIVE_PAGE_PROMO_EXPERIMENT_NAME,
    experimentType: ExperimentType.SERVER_SIDE,
    shouldActivate: eligibleArticle || (pageType === LIVE_PAGE && enrolled),
    activationKey: pathname,
  });

  return (
    eligibleArticle && experimentVariant === LIVE_PAGE_PROMO_EXPERIMENT_VARIANT
  );
};

export default useShowLivePagePromoExperiment;
