import { useEffect, useRef } from 'react';

const useInterval = (callback: () => void, delayMs: number | null) => {
  const savedCallback = useRef(callback);

  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  useEffect(() => {
    if (delayMs === null) return undefined;

    const intervalId = setInterval(() => savedCallback.current(), delayMs);

    return () => clearInterval(intervalId);
  }, [delayMs]);
};

export default useInterval;
