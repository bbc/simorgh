import isLive from '#app/lib/utilities/isLive';
import { UAS_CLIENT_TIMEOUT_MS } from './index';
import getAuthHeaders from './getAuthHeaders';
import { refreshTokensIfExpired } from './tokenRefresh/tokenManager';
import { buildBatchReadsPayload } from './uasUtility';
import type { TopicReadData } from './uasUtility';

// UAS POC — write-side infra shared by Option 1 (article reads, via
// useSyncTopicsToUAS) and Option 2 (saved articles, via upsertArticleData).
// The batch reads endpoint lives at /my/batch/reads, a different shape to the
// single-item /my/{activityType} endpoints used elsewhere in uasApi, so it
// doesn't go through the shared uasApiRequest helper.
const getUasHost = () =>
  isLive() ? 'activity.api.bbc.com' : 'activity.test.api.bbc.com';

const buildBatchReadsUrl = () => `https://${getUasHost()}/my/batch/reads`;

const postBatchReads = async (
  topics: TopicReadData[],
  isRefreshAvailable: boolean,
): Promise<void> => {
  if (!topics.length) return;

  const body = buildBatchReadsPayload(topics);

  await refreshTokensIfExpired(isRefreshAvailable);

  await fetch(buildBatchReadsUrl(), {
    method: 'POST',
    headers: {
      ...getAuthHeaders(),
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(UAS_CLIENT_TIMEOUT_MS),
  });
};

export default postBatchReads;
