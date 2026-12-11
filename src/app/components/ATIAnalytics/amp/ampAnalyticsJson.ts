// The pageview request needs to have the ${base} value not interpolated.
/* eslint-disable no-template-curly-in-string */
/* eslint-disable prefer-template */
import { reverbUrlHelper } from '@bbc/reverb-url-helper';

import { addArticleFreshnessToUrl } from '#app/lib/analyticsUtils/getArticleFreshness';
import { ATIAnalyticsProps } from '../types';

const ampAnalyticsJson = ({ reverbParams }: ATIAnalyticsProps) => {
  const ampAnalyticsRequestConfiguration =
    reverbUrlHelper.getAmpAnalyticsPageViewUrl(reverbParams);

  return {
    transport: {
      beacon: false,
      xhrpost: false,
      image: true,
    },
    requests: {
      ...ampAnalyticsRequestConfiguration,
      ...(ampAnalyticsRequestConfiguration && {
        pageview: addArticleFreshnessToUrl({
          url: ampAnalyticsRequestConfiguration.pageview,
          freshness:
            reverbParams?.params.page.additionalProperties
              ?.experience_presentation,
        }),
      }),
    },
    triggers: { trackPageview: { on: 'visible', request: 'pageview' } },
  };
};

export default ampAnalyticsJson;
