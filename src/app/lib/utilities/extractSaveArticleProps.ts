import type {
  Article,
  OptimoBlock,
  OptimoRawImageBlock,
} from '#app/models/types/optimo';
import type { TopicTag } from '#app/models/types/metadata';
import extractPromoImage from '#app/lib/utilities/extractPromoImage';
import buildIChefURL from '#app/lib/utilities/ichefURL';
import filterForBlockType from '#app/lib/utilities/blockHandlers';
import type { PageTypes } from '#app/models/types/global';
import { ARTICLE_PAGE, MEDIA_ARTICLE_PAGE } from '#app/routes/utils/pageTypes';

/**
 * Extracts metadata needed for SaveArticleButton from full article page data.
 *
 * This middleware function acts as a single point of configuration for what data
 * the SaveArticleButton component requires. When expanding SaveArticleButton's
 * metadata needs, only this function needs to be updated.
 *
 * @param articlePageData - Full article page data
 * @param pageType - Rendered page type, used to identify media articles
 * @returns Minimal SaveArticlePageData object containing only required fields
 */

// UAS POC — Option 2 (saved articles): topics captured here so saving an
// article can also feed the shared batch reads signal (see upsertArticleData).
// Keyed by topicName, mirroring the ws_bbc_topics/topic_recommnds shape used
// elsewhere for topic tracking.
export type SaveArticleTopics = Record<string, { id: string; path: string }>;

export interface SaveArticlePageData {
  canonicalUrl?: string;
  promoImage?: string;
  promoImageAltText?: string;
  headline?: string | null;
  topics?: SaveArticleTopics;
}

// MediaArticle pages nest their promo image inside an audio/video block's
// aresMedia block, rather than as a top-level content block.
const MEDIA_BLOCK_TYPES = ['audio', 'video'];
const MEDIA_IMAGE_ORIGIN_CODES = ['mpv', 'pips'];

type OptimoContainerBlock = OptimoBlock & {
  model: { blocks?: OptimoBlock[] };
};

const isMediaBlock = (block: OptimoBlock): block is OptimoContainerBlock =>
  MEDIA_BLOCK_TYPES.includes(block.type);

const findPromoImageBlocks = (
  contentBlocks: OptimoBlock[] | undefined,
  pageType: PageTypes,
) => {
  if (pageType !== MEDIA_ARTICLE_PAGE) {
    return filterForBlockType(contentBlocks, 'image');
  }

  const mediaBlock = contentBlocks?.find(isMediaBlock);
  const aresMediaBlock = filterForBlockType(
    mediaBlock?.model?.blocks,
    'aresMedia',
  ) as OptimoContainerBlock | undefined;

  const mediaImageBlock = filterForBlockType(
    aresMediaBlock?.model?.blocks,
    'image',
  );
  if (mediaImageBlock) return mediaImageBlock;

  return filterForBlockType(contentBlocks, 'image');
};

const isFilenameOnlyMediaImage = (rawBlock?: OptimoRawImageBlock) =>
  MEDIA_IMAGE_ORIGIN_CODES.includes(rawBlock?.model?.originCode ?? '') &&
  !rawBlock?.model?.locator?.includes('/');

// UAS POC — Option 2 (saved articles): narrows the full TopicTag objects
// down to the id/path fields needed downstream (for the batch reads sync),
// keyed by topicName to match the existing ws_bbc_topics/topic_recommnds shape.
const buildSaveArticleTopics = (topics: TopicTag[] = []): SaveArticleTopics =>
  topics.reduce<SaveArticleTopics>((acc, { topicName, topicId, topicUrl }) => {
    acc[topicName] = { id: topicId, path: topicUrl };
    return acc;
  }, {});

const extractSaveArticleProps = (
  articlePageData: Article,
  pageType: PageTypes = ARTICLE_PAGE,
): SaveArticlePageData => {
  const contentBlocks = articlePageData?.content?.model?.blocks;
  const promoImageBlocks = findPromoImageBlocks(contentBlocks, pageType);

  // Image block from default promo image
  const defaultPromoImageBlocks =
    articlePageData?.promo?.images?.defaultPromoImage?.blocks;
  // Image block from content promo image
  const contentPromoImageBlocks = promoImageBlocks?.model?.blocks;

  const defaultPromoImage = extractPromoImage(defaultPromoImageBlocks ?? []);
  const contentPromoImage = extractPromoImage(contentPromoImageBlocks ?? []);

  const hasDefaultPromoImageBlocks = Boolean(defaultPromoImageBlocks?.length);
  const selectedPromoImage =
    hasDefaultPromoImageBlocks &&
    !isFilenameOnlyMediaImage(defaultPromoImage.rawBlock)
      ? defaultPromoImage
      : contentPromoImage;

  const { altText, rawBlock } = selectedPromoImage;

  const promoImageUrl =
    rawBlock?.model?.locator && rawBlock?.model?.originCode
      ? buildIChefURL({
          originCode: rawBlock.model.originCode,
          locator: rawBlock.model.locator,
          resolution: 320,
        })
      : '';

  const headlineBlock = filterForBlockType(contentBlocks, 'headline');
  const headline =
    headlineBlock?.model?.blocks?.[0]?.model?.blocks?.[0]?.model?.text ||
    articlePageData?.promo?.headlines?.seoHeadline ||
    '';

  return {
    canonicalUrl: articlePageData?.metadata?.locators?.canonicalUrl || '',
    promoImage: promoImageUrl,
    promoImageAltText: altText,
    headline,
    topics: buildSaveArticleTopics(articlePageData?.metadata?.topics),
  };
};

export default extractSaveArticleProps;
