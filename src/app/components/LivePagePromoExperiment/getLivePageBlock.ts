import { Curation } from '#app/models/types/curationData';
import makeRelativeUrlPath from '#app/lib/utilities/makeRelativeUrlPath';
import getIndexOfFirstNonBanner from '#app/pages/utils/getIndexOfFirstNonBanner';

export type LivePagePromo = {
  headline: string;
  destinationUrl: string;
};

export const isSameServiceLiveUrl = (url: string, service: string) => {
  const relativeUrl = makeRelativeUrlPath(
    url.replace(/^https?:\/\/www\.test\.bbc\.com(?=\/)/i, ''),
  );
  if (!relativeUrl?.startsWith('/') || relativeUrl.startsWith('//')) {
    return false;
  }
  const { pathname } = new URL(relativeUrl, 'https://www.bbc.com');
  const [pageService, pageType, id] = pathname.split('/').filter(Boolean);
  return pageService === service && pageType === 'live' && Boolean(id);
};

const getLivePageBlock = (
  curations: Curation[],
  service: string,
): LivePagePromo | null => {
  const index = getIndexOfFirstNonBanner(curations);
  const summaries = curations[index]?.summaries ?? [];
  const livePage = summaries.find(
    ({ isLive, link, title }) =>
      isLive && link && title && isSameServiceLiveUrl(link, service),
  );

  return livePage
    ? { headline: livePage.title, destinationUrl: livePage.link }
    : null;
};

export default getLivePageBlock;
