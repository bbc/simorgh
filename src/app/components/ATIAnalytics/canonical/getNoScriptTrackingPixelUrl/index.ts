import { reverbUrlHelper } from '@bbc/reverb-url-helper';

import { addArticleFreshnessToUrl } from '#app/lib/analyticsUtils/getArticleFreshness';
import { ATIAnalyticsProps } from '../../types';

const getNoScriptTrackingPixelUrl = ({ reverbParams }: ATIAnalyticsProps) =>
  addArticleFreshnessToUrl({
    url: reverbUrlHelper.getTrackingPixelSrc(reverbParams),
    freshness:
      reverbParams?.params.page.additionalProperties?.experience_presentation,
  });

export default getNoScriptTrackingPixelUrl;
