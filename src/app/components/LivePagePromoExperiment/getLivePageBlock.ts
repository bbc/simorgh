import { TopStoryItem } from '#app/pages/ArticlePage/PagePromoSections/TopStoriesSection/types';

export type LivePagePromo = {
  headline: string;
  destinationUrl: string;
};

const getLivePageBlock = (
  topStories: TopStoryItem[] | null | undefined,
): LivePagePromo | null =>
  topStories?.find(item => item?.type === 'tipo-live' && item.isLive) ?? null;

export default getLivePageBlock;
