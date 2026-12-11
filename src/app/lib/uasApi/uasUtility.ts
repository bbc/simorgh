import type { Services } from '#app/models/types/global';
import type {
  SaveArticlePageData,
  SaveArticleTopics,
} from '#app/lib/utilities/extractSaveArticleProps';
import type { UasApiRequestBody } from './index';

export interface SavedArticle {
  id: string;
  title: string;
  link: string;
  promoImage?: string;
  type: string;
  description?: string;
  imageAlt: string;
  imageUrl: string;
}

const USER_ID_COOKIE_KEY = 'ckns_sylphid';

const FAVOURITES_CONFIG = {
  activityType: 'favourites',
  resourceDomain: 'world-service-news',
  resourceType: 'article',
  action: 'favourited',
} as const;

const FOLLOWS_CONFIG = {
  activityType: 'follows',
  resourceDomain: 'world-service-news',
  resourceType: 'topic',
  action: 'followed',
} as const;

// UAS POC — shared by Option 1 (article reads) and Option 2 (saved
// articles): both options write "reads" activity using this config.
const READS_CONFIG = {
  activityType: 'reads',
  resourceDomain: 'world-service-news',
  resourceType: 'topic',
  action: 'read',
} as const;

export type ActivityType =
  | (typeof FAVOURITES_CONFIG)['activityType']
  | (typeof FOLLOWS_CONFIG)['activityType']
  | (typeof READS_CONFIG)['activityType'];

const buildGlobalId = (
  resourceId: string,
  resourceDomain: string = FAVOURITES_CONFIG.resourceDomain,
  resourceType: string = FAVOURITES_CONFIG.resourceType,
): string => `urn:bbc:${resourceDomain}:${resourceType}:${resourceId}`;

interface MetadataComparisonResult {
  hasChanges: boolean;
}

/**
 * Extracts current live metadata from article page data.
 *
 * To add a new field: add it to the returned object below.
 * The compareMetadataWithSaved function will automatically include it.
 *
 * @param saveArticlePageData - Current article metadata props
 * @param articleId - Article's unique identifier
 * @param service - BBC service name (e.g., 'arabic', 'portuguese')
 * @returns Object with tracked metadata fields
 */
const sanitiseMetadataString = (value: string | null | undefined): string =>
  value?.replace(/\s+/g, ' ').trim() ?? '';

const buildCurrentMetadata = (
  saveArticlePageData: SaveArticlePageData,
  { articleId, service }: { articleId: string; service: Services },
): Record<string, unknown> => {
  const { headline, promoImage, promoImageAltText, canonicalUrl } =
    saveArticlePageData;
  return {
    articleId,
    service,
    title: sanitiseMetadataString(headline),
    promoImage,
    promoImageAltText: sanitiseMetadataString(promoImageAltText),
    locatorUrl: canonicalUrl,
  };
};

/**
 * Compares current article metadata against saved metadata.
 *
 * New fields added to buildCurrentMetadata() are automatically included in
 * comparisons.
 *
 * @param currentMetadata - Live metadata from article
 * @param savedMetadata - Metadata stored in UAS
 * @returns Object with hasChanges flag
 */
const compareMetadataWithSaved = (
  currentMetadata: Record<string, unknown>,
  savedMetadata: Record<string, unknown>,
): MetadataComparisonResult => ({
  hasChanges: Object.entries(currentMetadata).some(
    ([key, value]) => savedMetadata[key] !== value,
  ),
});

const createFavouritesPayload = ({
  articleId,
  service,
  saveArticlePageData,
}: {
  articleId: string;
  service: Services;
  saveArticlePageData: SaveArticlePageData;
}): UasApiRequestBody => ({
  activityType: FAVOURITES_CONFIG.activityType,
  resourceDomain: FAVOURITES_CONFIG.resourceDomain,
  resourceType: FAVOURITES_CONFIG.resourceType,
  resourceId: articleId,
  action: FAVOURITES_CONFIG.action,
  resourceTitle: service,
  metaData: buildCurrentMetadata(saveArticlePageData, {
    articleId,
    service,
  }),
});

export interface FollowTopicData {
  topicId: string;
  title: string;
  url: string;
}

const buildTopicMetadata = (
  { topicId, title, url }: FollowTopicData,
  service: Services,
): Record<string, unknown> => ({
  topicId,
  title: sanitiseMetadataString(title),
  locatorUrl: url,
  service,
});

const createFollowsPayload = (
  topicData: FollowTopicData,
  service: Services,
): UasApiRequestBody => ({
  activityType: FOLLOWS_CONFIG.activityType,
  resourceDomain: FOLLOWS_CONFIG.resourceDomain,
  resourceType: FOLLOWS_CONFIG.resourceType,
  resourceId: topicData.topicId,
  action: FOLLOWS_CONFIG.action,
  resourceTitle: service,
  metaData: buildTopicMetadata(topicData, service),
});

export interface TopicReadData {
  topicId: string;
  topicName: string;
  service: Services;
  count?: number;
}

export interface BatchReadActivityItem {
  activityType: string;
  resourceDomain: string;
  resourceType: string;
  resourceId: string;
  action: string;
  metaData: Record<string, unknown>;
  activityTime: string;
}

// UAS POC — shared batch-reads payload builders, used by both Option 1
// (via useSyncTopicsToUAS) and Option 2 (via upsertArticleData).
// UAS's batch reads endpoint expects topic resourceIds as optimo URNs,
// e.g. "urn:bbc:optimo::topic:cv62ywnkw6xyo" (note the double colon).
const buildTopicReadResourceId = (topicId: string): string =>
  `urn:bbc:optimo::topic:${topicId}`;

const buildReadActivityItem = ({
  topicId,
  topicName,
  service,
  count,
}: TopicReadData): BatchReadActivityItem => ({
  activityType: READS_CONFIG.activityType,
  resourceDomain: READS_CONFIG.resourceDomain,
  resourceType: READS_CONFIG.resourceType,
  resourceId: buildTopicReadResourceId(topicId),
  action: READS_CONFIG.action,
  metaData: {
    topicName: sanitiseMetadataString(topicName),
    service,
    count: count ?? 1,
  },
  activityTime: new Date().toISOString(),
});

const buildBatchReadsPayload = (
  topics: TopicReadData[],
): BatchReadActivityItem[] => topics.map(buildReadActivityItem);

// UAS POC — Option 2 (saved articles): converts the topics captured at
// save-article time (see extractSaveArticleProps) into the shape
// buildBatchReadsPayload expects, so saving an article can also feed its
// topics into the shared reads signal.
const buildTopicReadDataFromSaveArticleTopics = (
  topics: SaveArticleTopics | undefined,
  service: Services,
): TopicReadData[] =>
  Object.entries(topics ?? {}).map(([topicName, { id }]) => ({
    topicId: id,
    topicName,
    service,
  }));

export {
  USER_ID_COOKIE_KEY,
  FAVOURITES_CONFIG,
  FOLLOWS_CONFIG,
  READS_CONFIG,
  buildGlobalId,
  createFavouritesPayload,
  createFollowsPayload,
  buildTopicMetadata,
  buildCurrentMetadata,
  compareMetadataWithSaved,
  sanitiseMetadataString,
  buildBatchReadsPayload,
  buildTopicReadDataFromSaveArticleTopics,
};

export type { MetadataComparisonResult };
