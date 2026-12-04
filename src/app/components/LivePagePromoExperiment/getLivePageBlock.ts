import { TopStoryItem } from '#app/pages/ArticlePage/PagePromoSections/TopStoriesSection/types';

const getLivePageBlock = (
  blocks: TopStoryItem[] | undefined,
  service: string,
) =>
  (blocks ?? []).find(
    block =>
      block?.type === 'tipo-live' &&
      block?.isLive === true &&
      block.serviceIdentifier?.toLowerCase() === service.toLowerCase(),
  );

export default getLivePageBlock;
