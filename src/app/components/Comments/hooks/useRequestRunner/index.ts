import { useCallback, useEffect, useRef, useState } from 'react';
import { TIMERS_MS } from '../../constants';
import { RequestType } from '../../types';

export type RequestState =
  | { status: 'idle' }
  | { status: 'loading'; type: RequestType; key?: string; isSlow: boolean }
  | { status: 'error'; type: RequestType; key?: string; error: unknown };

export type RunRequestParams<T> = {
  type: RequestType;
  key?: string;
  request: () => Promise<T>;
  onSuccess: (value: T) => void;
};

export type RunRequest = <T>(params: RunRequestParams<T>) => Promise<boolean>;

const IDLE_STATE: RequestState = { status: 'idle' };

const useRequestRunner = (initialState: RequestState = IDLE_STATE) => {
  const [request, setRequest] = useState<RequestState>(initialState);
  const isRunningRef = useRef(false);
  const currentRequestIdRef = useRef(0);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  }, []);

  useEffect(
    () => () => {
      currentRequestIdRef.current += 1;
      isRunningRef.current = false;
      clearTimers();
    },
    [clearTimers],
  );

  const run: RunRequest = useCallback(
    async ({ type, key, request: makeRequest, onSuccess }) => {
      if (isRunningRef.current) return false;

      isRunningRef.current = true;
      currentRequestIdRef.current += 1;
      const requestId = currentRequestIdRef.current;
      const isCurrent = () => currentRequestIdRef.current === requestId;

      const settle = (nextState: RequestState) => {
        currentRequestIdRef.current += 1;
        isRunningRef.current = false;
        clearTimers();
        setRequest(nextState);
      };

      setRequest({ status: 'loading', type, key, isSlow: false });

      timersRef.current = [
        setTimeout(() => {
          if (isCurrent()) {
            setRequest({ status: 'loading', type, key, isSlow: true });
          }
        }, TIMERS_MS.slowRequestWarning),
        setTimeout(() => {
          if (isCurrent()) {
            settle({
              status: 'error',
              type,
              key,
              error: new Error('Comments request timed out'),
            });
          }
        }, TIMERS_MS.requestTimeout),
      ];

      try {
        const value = await makeRequest();

        if (!isCurrent()) return false;

        onSuccess(value);
        settle(IDLE_STATE);

        return true;
      } catch (error) {
        if (isCurrent()) settle({ status: 'error', type, key, error });

        return false;
      }
    },
    [clearTimers],
  );

  return { request, run };
};

export default useRequestRunner;
