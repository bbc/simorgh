import { use, useCallback, useEffect, useState } from 'react';

import {
  isMobile,
  MOBILE_MEDIA_QUERY,
} from '#app/contexts/AppOptimizelyProvider/userAttributes';
import { RequestContext } from '#app/contexts/RequestContext';
import useMediaQuery from '#app/hooks/useMediaQuery';
import useOptimizelyVariation, {
  ExperimentType,
} from '#app/hooks/useOptimizelyVariation';
import { ARTICLE_PAGE, LIVE_PAGE } from '#app/routes/utils/pageTypes';
import {
  LIVE_PAGE_PROMO_EXPERIMENT_NAME,
  LIVE_PAGE_PROMO_EXPERIMENT_VARIANT,
} from './config';
import { hasEnrolled } from './engagementTracking';
import { LivePagePromo } from './getLivePageBlock';
import useLivePromoDecisionTracking from './useLivePromoDecisionTracking';

const useShowLivePagePromoExperiment = (livePage?: LivePagePromo | null) => {
  const { pageType, pathname, statusCode } = use(RequestContext);
  const [isMobileViewport, setIsMobileViewport] = useState(false);
  const [enrolled, setEnrolled] = useState(false);
  const handleViewport = useCallback(() => {
    setIsMobileViewport(isMobile());
  }, []);

  useMediaQuery(MOBILE_MEDIA_QUERY, handleViewport);

  useEffect(() => {
    setEnrolled(pageType === LIVE_PAGE && hasEnrolled());
  }, [pageType]);

  const eligibleArticle =
    pageType === ARTICLE_PAGE && isMobileViewport && Boolean(livePage);
  useLivePromoDecisionTracking();
  const experimentVariant = useOptimizelyVariation({
    experimentName: LIVE_PAGE_PROMO_EXPERIMENT_NAME,
    experimentType: ExperimentType.SERVER_SIDE,
    shouldActivate:
      eligibleArticle ||
      (pageType === LIVE_PAGE && statusCode === 200 && enrolled),
    activationKey: pathname,
  });

  return (
    eligibleArticle && experimentVariant === LIVE_PAGE_PROMO_EXPERIMENT_VARIANT
  );
};

export default useShowLivePagePromoExperiment;
