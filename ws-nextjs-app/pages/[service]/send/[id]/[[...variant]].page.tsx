import dynamic from 'next/dynamic';

import { UGC_PAGE } from '#app/routes/utils/pageTypes';
import PageDataParams from '#models/types/pageDataParams';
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

  const { pageData = null, status } = data;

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
      status: status ?? 500,
      variant,
    },
  };
});

export default UGCPageLayout;
