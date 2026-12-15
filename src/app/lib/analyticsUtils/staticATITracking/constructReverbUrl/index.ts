import { use } from 'react';

import { reverbUrlHelper } from '@bbc/reverb-url-helper';

import { RequestContext } from '#app/contexts/RequestContext';
import { ReverbParamsContext } from '#app/contexts/ReverbParamsContext';
import { ServiceContext } from '#app/contexts/ServiceContext';
import extractATITrackingProps from '#app/lib/analyticsUtils/extractATITrackingProps';
import { addArticleFreshnessToUrl } from '#app/lib/analyticsUtils/getArticleFreshness';
import { EventTrackingProps } from '#app/lib/analyticsUtils/types';
import { getEnvConfig } from '#app/lib/utilities/getEnvConfig';
import { buildReverbEventModel } from '../../atiUrl';

export default ({
  eventTrackingData,
  eventType,
}: EventTrackingProps & {
  isStatic?: boolean;
}) => {
  const { pageType } = use(RequestContext);
  const { atiAnalyticsAppName, lang } = use(ServiceContext);
  const { reverbParams: pageViewParams } = use(ReverbParamsContext);
  const atiTrackingParams = extractATITrackingProps({
    eventTrackingData,
    eventType,
  });

  const reverbParams = buildReverbEventModel(atiTrackingParams);
  const additionalParams = {
    atiAnalyticsAppName,
    serviceLanguage: lang,
    pageType,
  };
  const env = getEnvConfig().SIMORGH_APP_ENV;

  const staticATITrackingURL =
    reverbUrlHelper.getLiteComponentViewClickTrackingUrl({
      ...reverbParams,
      additionalParams,
      env,
    });

  return addArticleFreshnessToUrl({
    url: staticATITrackingURL,
    freshness:
      pageViewParams?.params.page.additionalProperties?.experience_presentation,
  });
};
