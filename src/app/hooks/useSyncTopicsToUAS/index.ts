import { use } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AccountContext } from '#app/contexts/AccountContext';
import postBatchReads from '#app/lib/uasApi/postBatchReads';
import uasKeys from '#app/lib/uasApi/queryKeys';
import type { TopicReadData } from '#app/lib/uasApi/uasUtility';

const useSyncTopicsToUAS = () => {
  const { hashedUserId = '', isRefreshAvailable } = use(AccountContext);
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (topics: TopicReadData[]) =>
      postBatchReads(topics, isRefreshAvailable),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: uasKeys.readsList(hashedUserId),
      });
    },
  });

  return {
    syncTopics: mutation.mutate,
    isSyncing: mutation.isPending,
    isSuccess: mutation.isSuccess,
    error: mutation.error,
  };
};

export default useSyncTopicsToUAS;
