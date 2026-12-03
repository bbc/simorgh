import { useEffect } from 'react';
import isLive from '#lib/utilities/isLive';
import {
  EXPERIMENTS,
  ExperimentName,
  VariationOf,
} from '#app/components/Experiment/experiments';
import useServerSide from './useServerSide';
import useClientSide from './useClientSide';

type Props<Name extends ExperimentName> = {
  /** Registered in `Experiment/experiments`, which sets its type. */
  experimentName: Name;
  /**
   * While false, returns null and records no impression, ignoring any
   * variation already assigned server-side. Defaults to true.
   */
  enabled?: boolean;
};

/**
 * Returns the user's variation. It doesn't tag trackers with the experiment:
 * use <Experiment> for that.
 */
const useOptimizelyVariation = <Name extends ExperimentName>({
  experimentName,
  enabled = true,
}: Props<Name>) => {
  const isServerSide = EXPERIMENTS[experimentName].type === 'server';

  // Call both, so the hook order never changes; only one is enabled.
  const serverVariation = useServerSide(
    experimentName,
    enabled && isServerSide,
  );
  const clientVariation = useClientSide(
    experimentName,
    enabled && !isServerSide,
  );

  const variation = isServerSide ? serverVariation : clientVariation;

  // The cast below trusts the registry, so flag keys it doesn't list.
  useEffect(() => {
    if (isLive() || !variation) return;

    const { variations }: { variations: readonly string[] } =
      EXPERIMENTS[experimentName];
    if (!variations.includes(variation)) {
      // eslint-disable-next-line no-console
      console.warn(
        `Optimizely returned "${variation}" for ${experimentName}, which isn't one of its variations in Experiment/experiments.`,
      );
    }
  }, [experimentName, variation]);

  // Optimizely returns a string; narrow it to the registered variations.
  return variation as VariationOf<Name> | null;
};

export default useOptimizelyVariation;
