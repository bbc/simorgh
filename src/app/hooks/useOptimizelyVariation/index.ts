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
  experimentType,
  enabled = true,
}: Props<Name>) => {
  const isServerSide = experimentType === ExperimentType.SERVER_SIDE;

  // Call both, so the hook order never changes; only one is enabled.
  const serverVariation = useServerSide(
    experimentName,
    enabled && isServerSide,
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
