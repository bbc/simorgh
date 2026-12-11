import { use, useEffect } from 'react';
import { AccountContext } from '#app/contexts/AccountContext';
import useSyncTopicsToUAS from '#app/hooks/useSyncTopicsToUAS';
import type { TopicReadData } from '#app/lib/uasApi/uasUtility';
import type { Services } from '#app/models/types/global';

const TOPIC_RECOMMNDS_STORAGE_KEY = 'topic_recommnds';
// Number of distinct topics a service needs to accumulate before its queue
// is flushed to UAS in one batch.
const SYNC_THRESHOLD = 3;

type StoredTopic = { count: number; id: string; path?: string };
type TopicRecommnds = Partial<Record<Services, Record<string, StoredTopic>>>;

const readTopicRecommnds = (): TopicRecommnds => {
  try {
    return JSON.parse(
      localStorage.getItem(TOPIC_RECOMMNDS_STORAGE_KEY) || '{}',
    );
  } catch {
    return {};
  }
};

const removeServiceTopics = (service: Services) => {
  const current = readTopicRecommnds();
  delete current[service];
  localStorage.setItem(TOPIC_RECOMMNDS_STORAGE_KEY, JSON.stringify(current));
};

const toTopicReadData = (
  service: Services,
  topics: Record<string, StoredTopic>,
): TopicReadData[] =>
  Object.entries(topics).map(([topicName, data]) => ({
    topicId: data.id,
    topicName,
    service,
    count: data.count,
  }));

/**
 * UAS POC — Option 1 (article reads).
 *
 * Flushes the `topic_recommnds` localStorage queue (populated while browsing
 * article pages) to UAS, one batch per service, once a service reaches
 * SYNC_THRESHOLD distinct topics. Only runs for signed-in users; guest users
 * keep using `ws_bbc_topics` for recommendations instead.
 */
const useTopicRecommendationsSync = () => {
  const { isSignedIn, isRefreshAvailable } = use(AccountContext);
  const { syncTopics } = useSyncTopicsToUAS();

  useEffect(() => {
    if (!isSignedIn || !isRefreshAvailable) return;
    if (typeof window === 'undefined' || !('localStorage' in window)) return;

    const topicRecommnds = readTopicRecommnds();

    (Object.entries(topicRecommnds) as [string, Record<string, StoredTopic>][])
      .filter(([, topics]) => Object.keys(topics).length >= SYNC_THRESHOLD)
      .forEach(([service, topics]) => {
        const typedService = service as Services;
        syncTopics(toTopicReadData(typedService, topics), {
          onSuccess: () => removeServiceTopics(typedService),
        });
      });
  }, [isSignedIn, isRefreshAvailable, syncTopics]);
};

export default useTopicRecommendationsSync;
