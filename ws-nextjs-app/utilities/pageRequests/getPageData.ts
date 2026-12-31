import { BFF_FETCH_ERROR } from '#app/lib/logger.const';
import { FetchError } from '#app/models/types/fetch';
import sendCustomMetric from '#utilities/customMetrics';
import { NON_200_RESPONSE } from '#utilities/customMetrics/metrics.const';
import getAgent from '#utilities/getAgent';
import fetchDataFromBFF from '#app/routes/utils/fetchDataFromBFF';
import nodeLogger from '#lib/logger.node';
import { PageTypes, Services, Variants } from '#app/models/types/global';
import { getEnvConfig } from '#app/lib/utilities/getEnvConfig';
import rewriteBbcUrls from '#utilities/rewriteBbcUrls';

const logger = nodeLogger(__filename);

type Props = {
  id?: string;
  page?: string;
  service: Services;
  variant?: Variants | null;
  rendererEnv?: string;
  resolvedUrl: string;
  pageType: PageTypes;
  isAmp?: boolean;
  disableRadioSchedule?: boolean;
  useTipo?: boolean;
  country?: string | null;
};

const getPageData = async ({
  id = '',
  page,
  service,
  variant,
  rendererEnv,
  resolvedUrl,
  pageType,
  isAmp,
  disableRadioSchedule,
  useTipo,
  country,
}: Props) => {
  const path = `${id}${rendererEnv ? `?renderer_env=${rendererEnv}` : ''}`;
  const url = new URL(path, 'https://www.bbc.com');
  const rendererEnvironment = url.searchParams.get('renderer_env');
  const pathname = `${id}${rendererEnvironment ? `?renderer_env=${rendererEnvironment}` : ''}`;

  let message;
  let status;
  let json;

  try {
    ({ status, json } = await fetchDataFromBFF({
      pathname,
      pageType,
      service,
      variant,
      page,
      getAgent,
      isAmp,
      disableRadioSchedule,
      useTipo,
      country,
    }));
  } catch (error: unknown) {
    ({ message, status } = error as FetchError);

    sendCustomMetric({
      metricName: NON_200_RESPONSE,
      statusCode: status,
      pageType,
      requestUrl: resolvedUrl,
    });

    logger.error(BFF_FETCH_ERROR, {
      service,
      status,
      pathname,
      message,
    });
  }

  const { SIMORGH_APP_ENV, SIMORGH_BASE_URL } = getEnvConfig();
  const shouldRewriteUrls =
    SIMORGH_APP_ENV === 'local' || SIMORGH_APP_ENV === 'test';

  const data = json
    ? {
        pageData:
          json.data && shouldRewriteUrls && SIMORGH_BASE_URL
            ? rewriteBbcUrls({
                data: json.data,
                baseUrl: SIMORGH_BASE_URL,
                rendererEnv: rendererEnvironment,
              })
            : json.data,
        status,
      }
    : { error: message, status };

  return { data };
};

export default getPageData;
