import {
  getHeadline,
  getIsLive,
  getUrl,
} from '#app/lib/utilities/getStoryPromoInfo';
import { TopStoryItem } from '#app/pages/ArticlePage/PagePromoSections/TopStoriesSection/types';
import makeRelativeUrlPath from '#app/lib/utilities/makeRelativeUrlPath';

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
  topStories: TopStoryItem[] | null | undefined,
  service: string,
): LivePagePromo | null => {
  const livePage = topStories?.find(item => {
    const isTipoLive = item.type === 'tipo-live';
    const headline = isTipoLive ? item.headline : getHeadline(item);
    const destinationUrl = isTipoLive ? item.destinationUrl : getUrl(item);
    const isLive = isTipoLive ? item.isLive : getIsLive(item);

    return (
      isLive &&
      Boolean(headline) &&
      Boolean(destinationUrl) &&
      isSameServiceLiveUrl(destinationUrl, service)
    );
  });

  if (!livePage) return null;

  const isTipoLive = livePage.type === 'tipo-live';
  return {
    headline: isTipoLive ? livePage.headline : getHeadline(livePage),
    destinationUrl: isTipoLive ? livePage.destinationUrl : getUrl(livePage),
  };
};

export default getLivePageBlock;
