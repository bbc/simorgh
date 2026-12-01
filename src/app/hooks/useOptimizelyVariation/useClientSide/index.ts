import { use, useEffect, useState } from 'react';
import { OptimizelyContext } from '@optimizely/react-sdk';
import decideOnce from '../decideOnce';

const useClientSide = (experimentName: string, enabled: boolean) => {
  const { optimizely } = use(OptimizelyContext);
  const [variation, setVariation] = useState<string | null>(null);

  // Decide only once enabled, so no impression is recorded before then.
  useEffect(() => {
    if (!enabled || !optimizely) return undefined;

    let cancelled = false;

    decideOnce(optimizely, experimentName).then(decidedVariation => {
      if (!cancelled) setVariation(decidedVariation);
    });

    return () => {
      cancelled = true;
    };
  }, [enabled, optimizely, experimentName]);

  return enabled ? variation : null;
};

export default useClientSide;
