import useClickTrackerHandler from '#hooks/useClickTrackerHandler';
import { isNotModifiedLeftClick } from '#hooks/useClickTrackerHandler/clickTypes';
import { STATIC_ATI_CLICK_TRACKING } from '#app/lib/analyticsUtils/analytics.const';

const useCombinedClickTrackerHandler = eventTrackingData => {
  const blockData = eventTrackingData?.block;
  const optimizely = eventTrackingData?.block?.optimizely;

  const {
    onClick: handleBlockLevelClick,
    [STATIC_ATI_CLICK_TRACKING]: staticTrackingInfo,
  } = useClickTrackerHandler({
    ...(blockData && {
      ...blockData,
      preventNavigation: true,
    }),
  });

  const combinedClickTacker = async event => {
    const shouldNavigate = isNotModifiedLeftClick(event);
    const nextPageUrl =
      event?.currentTarget?.href ||
      event?.target?.href ||
      eventTrackingData?.url;

    let trackedOptimizely;
    if (blockData && handleBlockLevelClick) {
      trackedOptimizely = await handleBlockLevelClick(event);
    }
    if (nextPageUrl && shouldNavigate) {
      try {
        if (trackedOptimizely) await trackedOptimizely.close();
        else if (optimizely) optimizely.close();
      } finally {
        window.location.assign(nextPageUrl);
      }
    }
  };

  return {
    onClick: combinedClickTacker,
    [STATIC_ATI_CLICK_TRACKING]: staticTrackingInfo,
  };
};

export default useCombinedClickTrackerHandler;
