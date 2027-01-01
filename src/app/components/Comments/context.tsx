import { createContext, use } from 'react';
import { RequestState, RunRequest } from './hooks/useRequestRunner';
import { CommentsTranslations } from './translations';
import {
  CommentsService,
  ForumSettings,
  Participation,
  RequestType,
} from './types';

export type CommentsContextValue = {
  service: CommentsService;
  translations: CommentsTranslations;
  forum: ForumSettings;
  timezone: string;
  participation: Participation;
  request: RequestState;
  run: RunRequest;
  announce: (message: string) => void;
};

const CommentsContext = createContext<CommentsContextValue | null>(null);

export const CommentsProvider = CommentsContext.Provider;

export const useComments = () => {
  const context = use(CommentsContext);

  if (!context) {
    throw new Error('useComments must be used within the Comments component');
  }

  return context;
};

type RequestStatusParams = {
  type: RequestType;
  key?: string;
};

export const useRequestStatus = ({ type, key }: RequestStatusParams) => {
  const { request } = useComments();

  const isCurrentRequest =
    request.status !== 'idle' && request.type === type && request.key === key;
  const isLoading = isCurrentRequest && request.status === 'loading';

  return {
    isBusy: request.status === 'loading',
    isLoading,
    isSlow: isLoading && request.status === 'loading' && request.isSlow,
    hasError: isCurrentRequest && request.status === 'error',
    error:
      isCurrentRequest && request.status === 'error'
        ? request.error
        : undefined,
  };
};
