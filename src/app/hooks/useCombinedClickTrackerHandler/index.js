import { STATIC_ATI_CLICK_TRACKING } from '#app/lib/analyticsUtils/analytics.const';
import useClickTrackerHandler from '#hooks/useClickTrackerHandler';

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
    const nextPageUrl = event?.target?.href || eventTrackingData?.url;

    if (blockData && handleBlockLevelClick) {
      await handleBlockLevelClick(event);
    }
    if (nextPageUrl) {
      if (optimizely) optimizely.close();
      window.location.assign(nextPageUrl);
    }
  };

  return {
    onClick: combinedClickTacker,
    [STATIC_ATI_CLICK_TRACKING]: staticTrackingInfo,
  };
};

export default useCombinedClickTrackerHandler;
