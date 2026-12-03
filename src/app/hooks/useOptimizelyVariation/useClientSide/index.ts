import { use, useEffect, useState } from 'react';
import { OptimizelyContext } from '@optimizely/react-sdk';
import decideOnce from '../decideOnce';

const useClientSide = (experimentName: string, enabled: boolean) => {
  const { optimizely, timeout } = use(OptimizelyContext);
  const [variation, setVariation] = useState<string | null>(null);

  // Decide only once enabled, so no impression is recorded before then.
  useEffect(() => {
    if (!enabled || !optimizely) return undefined;

    let cancelled = false;

    // Waits no longer than the provider's timeout, as useDecision did, so slow
    // loaders get no decision rather than a late change of variation.
    decideOnce(optimizely, experimentName, timeout).then(decidedVariation => {
      if (!cancelled) setVariation(decidedVariation);
    });

    return () => {
      cancelled = true;
    };
  }, [enabled, optimizely, experimentName, timeout]);

  return enabled ? variation : null;
};

export default useClientSide;
