import { reverbUrlHelper } from '@bbc/reverb-url-helper';

import { addArticleFreshnessToUrl } from '#app/lib/analyticsUtils/getArticleFreshness';
import { AMPAnalyticsData, ATIAnalyticsProps } from '../types';
import getAmpAnalyticsJson from './ampAnalyticsJson';
import styles from './index.module.scss';

const TRANSPARENT_PIXEL =
  'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

const getFallbackPixelUrl = ({ reverbParams }: ATIAnalyticsProps) => {
  if (!reverbParams) return null;

  const { page } = reverbParams.params;
  const url = reverbUrlHelper.getOperaMiniPageViewUrl({
    ...reverbParams,
    params: {
      ...reverbParams.params,
      page: {
        ...page,
        additionalProperties: {
          ...page.additionalProperties,
          x5: null,
          referrer_url: null,
        },
      },
    },
  });

  return url
    ? addArticleFreshnessToUrl({
        url,
        freshness: page.additionalProperties?.experience_presentation,
      })
    : null;
};

const JsonInlinedScript = (data: AMPAnalyticsData) => (
  <script
    type="application/json"
    // biome-ignore lint/security/noDangerouslySetInnerHtml: AMP analytics requires inline JSON.
    dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
  />
);

const AmpATIAnalytics = ({ reverbParams }: ATIAnalyticsProps) => {
  const fallbackPixelUrl = getFallbackPixelUrl({ reverbParams });

  return (
    <>
      {fallbackPixelUrl && (
        // Opera Mini ignores srcset; other supported browsers use the data URI.
        <img
          src={fallbackPixelUrl}
          srcSet={`${TRANSPARENT_PIXEL} 1x`}
          width={1}
          height={1}
          alt=""
          aria-hidden="true"
          decoding="async"
          className={styles.fallbackPixel}
        />
      )}
      <amp-analytics data-e2e="ati-amp-analytics">
        {JsonInlinedScript(
          getAmpAnalyticsJson({
            reverbParams,
          }),
        )}
      </amp-analytics>
    </>
  );
};

export default AmpATIAnalytics;
