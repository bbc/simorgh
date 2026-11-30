import { ReactNode, use, useEffect, useState } from 'react';
import { OptimizelyContext, ReactSDKClient } from '@optimizely/react-sdk';
import useOptimizelyVariation, {
  ExperimentType,
} from '#app/hooks/useOptimizelyVariation';
import { ExperimentProvider } from '#app/contexts/ExperimentContext';
import { ExperimentName, VariationOf } from './experiments';

type Children = (variation: string | null) => ReactNode;

type Props<Name extends ExperimentName> = {
  /** Must be listed in `./experiments`, which also types `variation`. */
  name: Name;
  children: (variation: VariationOf<Name> | null) => ReactNode;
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

const ImmediateExperiment = ({
  name,
  type,
  children,
}: {
  name: string;
  type: ExperimentType;
  children: Children;
}) => {
  const variation = useOptimizelyVariation({
    experimentName: name,
    experimentType: type,
  });

  return (
    <ExperimentProvider experimentName={name} experimentVariant={variation}>
      {children(variation)}
    </ExperimentProvider>
  );
};

// decide() records an impression on every call, so share one decision per name.
const deferredDecisions = new WeakMap<
  ReactSDKClient,
  Map<string, Promise<string | null>>
>();

const decideOnce = (optimizely: ReactSDKClient, name: string) => {
  let decisions = deferredDecisions.get(optimizely);
  if (!decisions) {
    decisions = new Map();
    deferredDecisions.set(optimizely, decisions);
  }

  let decision = decisions.get(name);
  if (!decision) {
    const clientDecisions = decisions;
    decision = optimizely.onReady().then(({ success }) => {
      if (!success) {
        // Not cached, so a later activation can try again.
        clientDecisions.delete(name);
        return null;
      }
      return optimizely.decide(name).variationKey;
    });
    decisions.set(name, decision);
  }

  return decision;
};

const DeferredExperiment = ({
  name,
  activate,
  children,
}: {
  name: string;
  activate: boolean;
  children: Children;
}) => {
  const { optimizely } = use(OptimizelyContext);
  const [variation, setVariation] = useState<string | null>(null);

  // Decide only once activated, so no impression is recorded before then.
  useEffect(() => {
    if (!activate || !optimizely) return undefined;

    let cancelled = false;

    decideOnce(optimizely, name).then(decidedVariation => {
      if (!cancelled) setVariation(decidedVariation);
    });

    return () => {
      cancelled = true;
    };
  }, [activate, optimizely, name]);

  const activeVariation = activate ? variation : null;

  return (
    <ExperimentProvider
      experimentName={name}
      experimentVariant={activeVariation}
    >
      {children(activeVariation)}
    </ExperimentProvider>
  );
};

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
  // Optimizely returns a string; narrow it to the registered variations.
  const renderChildren = children as Children;

  return activate === undefined ? (
    <ImmediateExperiment name={name} type={type}>
      {renderChildren}
    </ImmediateExperiment>
  ) : (
    <DeferredExperiment name={name} activate={activate}>
      {renderChildren}
    </DeferredExperiment>
  );
};

export type { ExperimentName, VariationOf } from './experiments';
export { ExperimentType };
export default Experiment;
