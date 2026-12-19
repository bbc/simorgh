import { useEffect } from 'react';

const useSendPWAStatus = (isPWA: boolean) => {
  useEffect(() => {
    // Service workers are only available in secure contexts. Turbopack treats
    // `!navigator.serviceWorker` as always false and removes it, so check with `in`.
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
      return;
    }

    const sendPWAStatus = () => {
      const sw = navigator.serviceWorker;

      if (sw.controller && sw.controller.state === 'activated') {
        sw.controller.postMessage({
          type: 'PWA_STATUS',
          isPWA,
        });
      }
    };

    const sw = navigator.serviceWorker;

    // if SW ready
    if (sw.ready && typeof sw.ready.then === 'function') {
      sw.ready.then(sendPWAStatus);
    }

    // Listen for SW taking control
    sw.addEventListener('controllerchange', sendPWAStatus);

    // eslint-disable-next-line consistent-return
    return () => {
      sw.removeEventListener('controllerchange', sendPWAStatus);
    };
  }, [isPWA]);
};

export default useSendPWAStatus;
