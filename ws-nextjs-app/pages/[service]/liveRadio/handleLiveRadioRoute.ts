import { LIVE_RADIO_PAGE } from '#app/routes/utils/pageTypes';
import { ROUTING_INFORMATION } from '#lib/logger.const';
import nodeLogger from '#lib/logger.node';
import { GetServerSidePropsContext } from 'next';
import PageDataParams from '#app/models/types/pageDataParams';
import parseRoute from '#app/routes/utils/parseRoute';
import { NOT_FOUND, OK } from '#app/lib/statusCodes.const';
import getPageData from '#utilities/pageRequests/getPageData';
import handleError from '#app/routes/utils/handleError';
import fetchToggles from '#app/lib/utilities/fetchToggles';
import isLive from '#app/lib/utilities/isLive';
import getEnvironment from '#app/routes/utils/getEnvironment';
import { Services } from '#app/models/types/global';

const logger = nodeLogger(__filename);

// TODO: `useTipo` is temporary. Remove it, this list and the legacy Live Radio
// layout once WS-3690 makes the TIPO response the default in the BFF.
const TIPO_LIVE_RADIO_SERVICES: Services[] = ['afrique', 'hausa'];

export default async (context: GetServerSidePropsContext) => {
  const { resolvedUrl } = context;
  const { renderer_env: rendererEnv } = context.query as PageDataParams;

  const resolvedUrlWithoutQuery = resolvedUrl.split('?')?.[0];

  const { service, variant } = parseRoute(resolvedUrl);

  if (!service) {
    context.res.statusCode = NOT_FOUND;

    return {
      props: {
        service,
        status: NOT_FOUND,
        variant: variant || null,
        pageType: LIVE_RADIO_PAGE,
        pathname: resolvedUrlWithoutQuery,
      },
    };
  }

  const toggles = await fetchToggles({ service });
  const { enabled: scheduleIsEnabled } = toggles.liveRadioSchedule;
  const disableRadioSchedule = !scheduleIsEnabled;

  const useTipo =
    !isLive() &&
    getEnvironment(resolvedUrl) === 'test' &&
    TIPO_LIVE_RADIO_SERVICES.includes(service);

  const { data } = await getPageData({
    id: resolvedUrlWithoutQuery,
    service,
    variant: variant || undefined,
    rendererEnv,
    resolvedUrl: resolvedUrlWithoutQuery,
    pageType: LIVE_RADIO_PAGE,
    disableRadioSchedule,
    useTipo,
  });

  const { pageData, status } = data;

  context.res.statusCode = status;

  let routingInfoLogger = logger.debug;

  if (status !== OK) {
    routingInfoLogger = logger.error;

    routingInfoLogger(ROUTING_INFORMATION, {
      url: resolvedUrlWithoutQuery,
      status,
      pageType: LIVE_RADIO_PAGE,
    });

    return {
      props: {
        service,
        status,
        variant: variant || null,
        pageType: LIVE_RADIO_PAGE,
        pathname: resolvedUrlWithoutQuery,
      },
    };
  }

  if (!pageData) {
    throw handleError('LiveRadioPage data is malformed', 500);
  }

  context.res.setHeader(
    'Cache-Control',
    'public, stale-if-error=300, stale-while-revalidate=120, max-age=30',
  );

  routingInfoLogger(ROUTING_INFORMATION, {
    url: resolvedUrlWithoutQuery,
    status,
    pageType: LIVE_RADIO_PAGE,
  });

  return {
    props: {
      id: resolvedUrlWithoutQuery,
      pageData: {
        ...pageData,
        metadata: { ...pageData.metadata, type: 'Live Radio' },
      },
      pageType: LIVE_RADIO_PAGE,
      pathname: resolvedUrlWithoutQuery,
      service,
      status,
      variant: variant || null,
    },
  };
};
