import { ReactNode } from 'react';
import useOptimizelyVariation from '#app/hooks/useOptimizelyVariation';
import { ExperimentProvider } from '#app/contexts/ExperimentContext';
import { ExperimentName, ExperimentTypeOf, VariationOf } from './experiments';

type Props<Name extends ExperimentName> = {
  /** Registered in `./experiments`, which sets its type and variations. */
  name: Name;
  /** A function receives the variation; plain children are only tagged. */
  children: ReactNode | ((variation: VariationOf<Name> | null) => ReactNode);
  /** Defers the decision until true. Client-side experiments only. */
  activate?: ExperimentTypeOf<Name> extends 'client' ? boolean : never;
};

/**
 * Decides an Optimizely experiment and attributes trackers rendered inside it.
 * Only mount it once the user is eligible, or use `activate`. See README.mdx.
 */
const Experiment = <Name extends ExperimentName>({
  name,
  activate,
  children,
}: Props<Name>) => {
  const variation = useOptimizelyVariation({
    experimentName: name,
    ...(activate !== undefined && { enabled: activate }),
  });

  return (
    <ExperimentProvider experimentName={name} experimentVariant={variation}>
      {typeof children === 'function' ? children(variation) : children}
    </ExperimentProvider>
  );
};

export type { ExperimentName, VariationOf } from './experiments';
export default Experiment;
