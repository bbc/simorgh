/* eslint-disable react-hooks/rules-of-hooks -- experimentType is fixed per call site */
import type {
  ExperimentName,
  VariationOf,
} from '#app/components/Experiment/experiments';
import useServerSide from './useServerSide';
import useClientSide from './useClientSide';

export enum ExperimentType {
  CLIENT_SIDE = 'client side experiment',
  SERVER_SIDE = 'server side experiment',
}

type Props<Name extends ExperimentName> = {
  /** Must be listed in `#app/components/Experiment/experiments`. */
  experimentName: Name;
  experimentType: ExperimentType;
  /** Skips the decision, and returns null, while false. Defaults to true. */
  enabled?: boolean;
};

/**
 * Returns the user's variation. It doesn't tag trackers with the experiment:
 * use <Experiment> for that.
 */
const useOptimizelyVariation = <Name extends ExperimentName>({
  experimentName,
  experimentType,
  enabled = true,
}: Props<Name>) => {
  const variation =
    experimentType === ExperimentType.SERVER_SIDE
      ? useServerSide(experimentName, enabled)
      : useClientSide(experimentName, enabled);

  // Optimizely returns a string; narrow it to the registered variations.
  return variation as VariationOf<Name> | null;
};

export default useOptimizelyVariation;
