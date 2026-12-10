import dynamic from 'next/dynamic';
import { GetServerSideProps } from 'next';
import { FetchError } from '#app/models/types/fetch';
import { Services } from '#app/models/types/global';
import PageDataParams from '#app/models/types/pageDataParams';
import {
  getPortraitVideoPageData,
  PortraitVideoTopics,
} from '#app/lib/config/portraitVideoPages';
import fetchConfig from '#app/lib/utilities/fetchConfig';
import {
  INTERNAL_SERVER_ERROR,
  NOT_FOUND,
  OK,
} from '#app/lib/statusCodes.const';
import { STATIC_PAGE } from '#app/routes/utils/pageTypes';
import deriveVariant from '#utilities/deriveVariant';

const PortraitVideosPage = dynamic(() => import('./PortraitVideosPage'));

const getErrorProps = ({
  service,
  variant,
  pathname,
  status,
}: {
  service: Services;
  variant: ReturnType<typeof deriveVariant>;
  pathname: string;
  status: number;
}) => ({
  props: {
    service,
    variant,
    status,
    timeOnServer: Date.now(),
    pathname,
  },
});

export const getServerSideProps: GetServerSideProps = async context => {
  const { service, variant: variantFromUrl } = context.query as PageDataParams;
  const variant = deriveVariant(variantFromUrl);
  const typedService = service as Services;
  const pathname = `/${service}/portrait-videos`;
  let topics: PortraitVideoTopics;

  try {
    const response = await fetchConfig<{ data: PortraitVideoTopics }>({
      service: typedService,
      pagePath: context.resolvedUrl,
      configType: 'portraitVideoTopics',
    });

    if (!response?.data) {
      context.res.statusCode = NOT_FOUND;
      return getErrorProps({
        service: typedService,
        variant,
        pathname,
        status: NOT_FOUND,
      });
    }

    topics = response.data;
  } catch (error) {
    const { status = INTERNAL_SERVER_ERROR } = error as FetchError;
    const pageStatus = status === NOT_FOUND ? NOT_FOUND : status;

    context.res.statusCode = pageStatus;
    return getErrorProps({
      service: typedService,
      variant,
      pathname,
      status: pageStatus,
    });
  }

  const pageData = await getPortraitVideoPageData(typedService, topics);

  if (!pageData?.slices.length) {
    context.res.statusCode = NOT_FOUND;
    return getErrorProps({
      service: typedService,
      variant,
      pathname,
      status: NOT_FOUND,
    });
  }

  context.res.setHeader(
    'Cache-Control',
    'public, max-age=300, stale-while-revalidate=600, stale-if-error=3600',
  );

  return {
    props: {
      service,
      variant,
      pageType: STATIC_PAGE,
      status: OK,
      timeOnServer: Date.now(),
      pathname,
      pageData: {
        ...pageData,
        metadata: {
          type: STATIC_PAGE,
          atiAnalytics: {
            pageIdentifier: 'portrait-videos.page',
          },
        },
      },
    },
  };
};

export default PortraitVideosPage;
