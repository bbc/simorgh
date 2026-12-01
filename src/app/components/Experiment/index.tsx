import { ReactNode } from 'react';
import useOptimizelyVariation, {
  ExperimentType,
} from '#app/hooks/useOptimizelyVariation';
import { ExperimentProvider } from '#app/contexts/ExperimentContext';
import { ExperimentName, VariationOf } from './experiments';

type Props<Name extends ExperimentName> = {
  /** Must be listed in `./experiments`, which also types `variation`. */
  name: Name;
  /** A function receives the variation; plain children are only tagged. */
  children: ReactNode | ((variation: VariationOf<Name> | null) => ReactNode);
} & (
  | {
      type: ExperimentType.SERVER_SIDE;
      activate?: never;
    }
  | {
      type: ExperimentType.CLIENT_SIDE;
      /** Defers the decision until true, without remounting children. */
      activate?: boolean;
    }
);

/**
 * Decides an Optimizely experiment and attributes trackers rendered inside it.
 * Only mount it once the user is eligible, or use `activate`. See README.mdx.
 */
const Experiment = <Name extends ExperimentName>({
  name,
  type,
  activate,
  children,
}: Props<Name>) => {
  const variation = useOptimizelyVariation({
    experimentName: name,
    experimentType: type,
    ...(activate !== undefined && { enabled: activate }),
  });

  return (
    <ExperimentProvider experimentName={name} experimentVariant={variation}>
      {typeof children === 'function' ? children(variation) : children}
    </ExperimentProvider>
  );
};

export type { ExperimentName, VariationOf } from './experiments';
export { ExperimentType };
export default Experiment;
