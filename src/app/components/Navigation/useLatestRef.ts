import { useEffect, useRef } from 'react';

/**
 * Keeps a ref updated with the latest value so long-lived event
 * listeners can access it without needing to resubscribe.
 */
const useLatestRef = <T>(value: T) => {
  const ref = useRef(value);
  useEffect(() => {
    ref.current = value;
  }, [value]);
  return ref;
};

export default useLatestRef;
