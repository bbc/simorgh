import { ReactNode, use, useEffect, useState } from 'react';
import { OptimizelyContext, ReactSDKClient } from '@optimizely/react-sdk';
import useOptimizelyVariation, {
  ExperimentType,
} from '#app/hooks/useOptimizelyVariation';
import { ExperimentProvider } from '#app/contexts/ExperimentContext';
import {
  EXPERIMENTS,
  ExperimentName,
  ExperimentTypeOf,
  VariationOf,
} from './experiments';

type Children = (variation: string | null) => ReactNode;

type Props<Name extends ExperimentName> = {
  /** Registered in `./experiments`, which sets its type and variations. */
  name: Name;
  children: (variation: VariationOf<Name> | null) => ReactNode;
  /** Defers the decision until true. Client-side experiments only. */
  activate?: ExperimentTypeOf<Name> extends 'client' ? boolean : never;
};

const EXPERIMENT_TYPES = {
  client: ExperimentType.CLIENT_SIDE,
  server: ExperimentType.SERVER_SIDE,
} as const;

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
  activate,
  children,
}: Props<Name>) => {
  const type = EXPERIMENT_TYPES[EXPERIMENTS[name].type];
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
export default Experiment;
