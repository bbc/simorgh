import { use } from 'react';
import { useQuery } from '@tanstack/react-query';
import getReadTopics from '#app/lib/uasApi/getReadTopics';
import type { RecommendedTopic } from '#app/lib/uasApi/getReadTopics';
import uasKeys from '#app/lib/uasApi/queryKeys';
import { AccountContext } from '#app/contexts/AccountContext';
import { ServiceContext } from '#app/contexts/ServiceContext';

// UAS POC — read/display side shared by Option 1 (article reads) and
// Option 2 (saved articles): both write to UAS /my/batch/reads, so this
// single GET /my/reads query surfaces topics synced by either option.
interface UseReadTopicsParams {
  itemsPerPage?: number;
  startIndex?: number;
}

interface UseReadTopicsReturn {
  recommendedTopics: RecommendedTopic[];
  total: number;
  isLoading: boolean;
  error: Error | null;
}

const useUASReadTopics = ({
  itemsPerPage = 10,
  startIndex = 0,
}: UseReadTopicsParams = {}): UseReadTopicsReturn => {
  const {
    hashedUserId = '',
    isRefreshAvailable,
    isTopicPersonalizationEnabled,
  } = use(AccountContext);
  const { service } = use(ServiceContext);

  const isQueryEnabled = !!hashedUserId && isTopicPersonalizationEnabled;

  const { data, isLoading, error } = useQuery({
    queryKey: uasKeys.readsPage(
      hashedUserId,
      startIndex,
      itemsPerPage,
      service,
    ),
    queryFn: ({ signal }) =>
      getReadTopics({
        itemsPerPage,
        startIndex,
        signal,
        isRefreshAvailable,
        service,
      }),
    enabled: isQueryEnabled,
  });

  return {
    recommendedTopics: data?.recommendedTopics ?? [],
    total: data?.total ?? 0,
    isLoading,
    error,
  };
};

export default useUASReadTopics;
