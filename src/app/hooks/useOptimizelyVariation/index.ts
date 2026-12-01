/* eslint-disable react-hooks/rules-of-hooks -- an experiment's type never changes */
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
  /** Skips the decision, and returns null, while false. Defaults to true. */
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
  const variation =
    EXPERIMENTS[experimentName].type === 'server'
      ? useServerSide(experimentName, enabled)
      : useClientSide(experimentName, enabled);

  // Optimizely returns a string; narrow it to the registered variations.
  return variation as VariationOf<Name> | null;
};

export default useOptimizelyVariation;
