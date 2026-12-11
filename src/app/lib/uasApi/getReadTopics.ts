import nodeLogger from '#lib/logger.node';
import type { Services } from '#app/models/types/global';
import { UAS_API_ERROR } from '../logger.const';
import uasApiRequest from './index';
import { READS_CONFIG } from './uasUtility';

// UAS POC — read/display side shared by Option 1 (article reads) and
// Option 2 (saved articles): GETs /my/reads, which both options write to.
const logger = nodeLogger(__filename);

export interface RecommendedTopic {
  id: string;
  title: string;
  service?: string;
}

export interface UasReadItem {
  activityType: string;
  resourceId: string;
  resourceType: string;
  resourceDomain: string;
  created: string;
  action: string;
  metaData?: {
    service?: string;
    count?: string;
    topicName?: string;
  };
  '@id': string;
}

export interface UasReadsResponse {
  total: number;
  pagination: {
    startIndex: number;
    itemsPerPage: number;
  };
  items: UasReadItem[];
}

interface GetReadTopicsParams {
  itemsPerPage?: number;
  startIndex?: number;
  signal?: AbortSignal;
  isRefreshAvailable: boolean;
  service?: Services;
}

// Reads' resourceId is a URN, e.g. "urn:bbc:optimo::topic:cv62ywnkw6xyo",
// unlike follows' resourceId which is the raw topic id. The final segment is
// the topic id, so ids can be compared against the followed-topics list.
const extractTopicId = (resourceId: string): string =>
  resourceId.split(':').pop() ?? resourceId;

const isTopicRead = (item: UasReadItem): boolean =>
  item.resourceType === 'topic' && Boolean(item.metaData?.topicName);

const belongsToService = (item: UasReadItem, service?: Services): boolean => {
  if (!service) return true;

  return item.metaData?.service?.toLowerCase() === service.toLowerCase();
};

const transformReadToTopic = (item: UasReadItem): RecommendedTopic => ({
  id: extractTopicId(item.resourceId),
  title: item.metaData?.topicName ?? '',
  service: item.metaData?.service,
});

// UAS can hold multiple read records for the same topic (e.g. different
// resourceId URN schemes), so de-dupe by the extracted topic id.
const dedupeById = (topics: RecommendedTopic[]): RecommendedTopic[] => {
  const seen = new Map<string, RecommendedTopic>();
  topics.forEach(topic => {
    if (!seen.has(topic.id)) seen.set(topic.id, topic);
  });
  return [...seen.values()];
};

interface SafeReadsResponse {
  items: UasReadItem[];
  total?: number;
}

const isUasReadItem = (item: unknown): item is UasReadItem =>
  typeof item === 'object' && item !== null;

const toSafeReadsResponse = (data: unknown): SafeReadsResponse => {
  const body =
    typeof data === 'object' && data !== null
      ? (data as Partial<UasReadsResponse>)
      : {};

  return {
    items: Array.isArray(body.items) ? body.items.filter(isUasReadItem) : [],
    total: typeof body.total === 'number' ? body.total : undefined,
  };
};

export type ReadTopicsData = {
  recommendedTopics: RecommendedTopic[];
  total: number;
  itemsPerPage: number;
  startIndex: number;
};

const getReadTopics = async ({
  itemsPerPage = 10,
  startIndex = 0,
  signal,
  isRefreshAvailable,
  service,
}: GetReadTopicsParams): Promise<ReadTopicsData> => {
  try {
    const response = await uasApiRequest('GET', READS_CONFIG.activityType, {
      queryParams: {
        startIndex,
        items: itemsPerPage,
        resourceDomain: READS_CONFIG.resourceDomain,
        resourceType: READS_CONFIG.resourceType,
        action: READS_CONFIG.action,
      },
      signal,
      isRefreshAvailable,
    });

    const data: unknown = await response.json();
    const { items, total } = toSafeReadsResponse(data);

    const recommendedTopics = dedupeById(
      items
        .filter(isTopicRead)
        .filter(item => belongsToService(item, service))
        .map(transformReadToTopic),
    );

    return {
      recommendedTopics,
      total: total ?? 0,
      itemsPerPage,
      startIndex,
    };
  } catch (error) {
    if (!signal?.aborted) {
      logger.error(UAS_API_ERROR, {
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }

    throw error;
  }
};

export default getReadTopics;
