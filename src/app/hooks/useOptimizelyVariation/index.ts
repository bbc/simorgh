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
  /**
   * Activates again when this changes, for example per page, rather than once
   * per page load.
   */
  activationKey?: string;
};

/**
 * Returns the user's variation. It doesn't tag trackers with the experiment:
 * use <Experiment> for that.
 */
const useOptimizelyVariation = <Name extends ExperimentName>({
  experimentName,
  enabled = true,
  activationKey,
}: Props<Name>) => {
  const isServerSide = EXPERIMENTS[experimentName].type === 'server';

  // Call both, so the hook order never changes; only one is enabled.
  const serverVariation = useServerSide(
    experimentName,
    enabled && isServerSide,
    activationKey,
  );
  const clientVariation = useClientSide(
    experimentName,
    enabled && !isServerSide,
  );

  // Optimizely returns a string; narrow it to the registered variations.
  return (
    isServerSide ? serverVariation : clientVariation
  ) as VariationOf<Name> | null;
};

export default useOptimizelyVariation;
