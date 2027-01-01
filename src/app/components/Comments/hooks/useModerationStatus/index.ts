import { useEffect, useRef, useState } from 'react';
import { TIMERS_MS } from '../../constants';
import { ModerationCheckStatus, OptimisticPostStatus } from '../../types';

type UseModerationStatusParams = {
  checkStatus: () => Promise<ModerationCheckStatus>;
  maxChecks: number;
};

const useModerationStatus = ({
  checkStatus,
  maxChecks,
}: UseModerationStatusParams) => {
  const [status, setStatus] = useState<OptimisticPostStatus>('WAITING');
  const checkStatusRef = useRef(checkStatus);

  useEffect(() => {
    checkStatusRef.current = checkStatus;
  }, [checkStatus]);

  useEffect(() => {
    let isActive = true;
    let checksRemaining = maxChecks;
    let timerId: ReturnType<typeof setTimeout> | undefined;

    const scheduleCheck = () => {
      timerId = setTimeout(async () => {
        try {
          const checkedStatus = await checkStatusRef.current();

          if (!isActive) return;

          checksRemaining -= 1;

          if (checkedStatus !== 'UNMODERATED' || checksRemaining <= 0) {
            setStatus(checkedStatus);
          } else {
            scheduleCheck();
          }
        } catch {
          if (isActive) setStatus('UNMODERATED');
        }
      }, TIMERS_MS.optimisticStatusCheck);
    };

    scheduleCheck();

    return () => {
      isActive = false;
      clearTimeout(timerId);
    };
  }, [maxChecks]);

  return status;
};

export default useModerationStatus;
