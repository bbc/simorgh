import { useEffect, useRef } from 'react';

/**
 * Gives long-lived listeners the latest value without resubscribing. The ref
 * is synced in a passive effect after the render, so it can briefly hold the
 * previous value.
 */
const useLatestRef = <T>(value: T) => {
  const ref = useRef(value);
  useEffect(() => {
    ref.current = value;
  }, [value]);
  return ref;
};

export default useLatestRef;
