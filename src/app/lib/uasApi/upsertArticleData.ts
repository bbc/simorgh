import uasApiRequest from '#app/lib/uasApi';
import {
  FAVOURITES_CONFIG,
  createFavouritesPayload,
  buildCurrentMetadata,
  buildTopicReadDataFromSaveArticleTopics,
} from '#app/lib/uasApi/uasUtility';
import postBatchReads from '#app/lib/uasApi/postBatchReads';
import type { SaveArticlePageData } from '#app/lib/utilities/extractSaveArticleProps';
import type { Services } from '#app/models/types/global';

interface SaveOrUpdateArticleMetadataParams {
  saveArticlePageData: SaveArticlePageData;
  articleId: string;
  service: Services;
  isRefreshAvailable: boolean;
}

const upsertArticleData = async ({
  saveArticlePageData,
  articleId,
  service,
  isRefreshAvailable,
}: SaveOrUpdateArticleMetadataParams): Promise<Record<string, unknown>> => {
  const body = createFavouritesPayload({
    saveArticlePageData,
    articleId,
    service,
  });
  // POST can do both create and update operations in UAS,
  // so we can use the same endpoint for both saving a new article and updating an existing one.
  // UAS will determine whether to create a new entry or update the existing one based on the unique resourceId provided in the payload.
  await uasApiRequest('POST', FAVOURITES_CONFIG.activityType, {
    body,
    isRefreshAvailable,
  });

  // UAS POC — Option 2 (saved articles): best-effort, also feed this
  // article's topics into the batch reads signal used for topic
  // recommendations. The save above has already succeeded, so a failure
  // here shouldn't surface as a save failure.
  try {
    const topicReads = buildTopicReadDataFromSaveArticleTopics(
      saveArticlePageData.topics,
      service,
    );
    await postBatchReads(topicReads, isRefreshAvailable);
  } catch {
    // Non-critical: ignore, the article save already succeeded.
  }

  return buildCurrentMetadata(saveArticlePageData, { articleId, service });
};

export default upsertArticleData;
