import { useEffect, useState } from 'react';

const useIsIOSStandalone = (): boolean => {
  const [isIOSStandalone, setIsIOSStandalone] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const { standalone } = window.navigator as Navigator & {
        standalone?: boolean;
      };
      setIsIOSStandalone(standalone === true);
    }
  }, []);

  return isIOSStandalone;
};

export default useIsIOSStandalone;
