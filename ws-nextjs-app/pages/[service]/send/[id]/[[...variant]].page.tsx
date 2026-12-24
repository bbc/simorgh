import dynamic from 'next/dynamic';
import PageDataParams from '#models/types/pageDataParams';
import { UGC_PAGE } from '#app/routes/utils/pageTypes';
import { INTERNAL_SERVER_ERROR } from '#app/lib/statusCodes.const';
import deriveVariant from '#utilities/deriveVariant';
import withRequestProps from '#utilities/pageRequests/withRequestProps';
import getPageData from '../../../../utilities/pageRequests/getPageData';

const UGCPageLayout = dynamic(() => import('./UGCPageLayout'));

export const getServerSideProps = withRequestProps(async context => {
  context.res.setHeader(
    'Cache-Control',
    'public, stale-if-error=300, stale-while-revalidate=120, max-age=30',
  );

  const {
    id,
    service,
    variant: variantFromUrl,
    renderer_env: rendererEnv,
  } = context.query as PageDataParams;

  const variant = deriveVariant(variantFromUrl);

  const { data } = await getPageData({
    id,
    service,
    variant,
    rendererEnv,
    resolvedUrl: context.resolvedUrl,
    pageType: UGC_PAGE,
  });

  const { pageData = null } = data;
  const status = data.status ?? INTERNAL_SERVER_ERROR;

  context.res.statusCode = status;

  return {
    props: {
      error: data?.error || null,
      id,
      pageData: pageData
        ? {
            ...pageData,
            metadata: {
              ...pageData.metadata,
              type: UGC_PAGE,
              atiAnalytics: {
                pageIdentifier: `${service}.send.${id}.page`,
                pageTitle: pageData.title,
                contentId: id,
              },
            },
          }
        : null,
      pageType: UGC_PAGE,
      pathname: context.resolvedUrl,
      service,
      status,
      variant,
    },
  };
});

export default UGCPageLayout;
