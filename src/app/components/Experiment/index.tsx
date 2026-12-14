import { ReactNode, use, useEffect, useState } from 'react';
import { OptimizelyContext } from '@optimizely/react-sdk';
import useOptimizelyVariation, {
  ExperimentType,
} from '#app/hooks/useOptimizelyVariation';
import { ExperimentProvider } from '#app/contexts/ExperimentContext';
import decideOnce from './decideOnce';
import {
  EXPERIMENTS,
  ExperimentName,
  ExperimentTypeOf,
  VariationOf,
} from './experiments';

type Children = ReactNode | ((variation: string | null) => ReactNode);

type Props<Name extends ExperimentName> = {
  /** Registered in `./experiments`, which sets its type and variations. */
  name: Name;
  /** A function receives the variation; plain children are only tagged. */
  children: ReactNode | ((variation: VariationOf<Name> | null) => ReactNode);
  /** Defers the decision until true. Client-side experiments only. */
  activate?: ExperimentTypeOf<Name> extends 'client' ? boolean : never;
};

const ExperimentContent = ({
  name,
  variation,
  children,
}: {
  name: string;
  variation: string | null;
  children: Children;
}) => {
  // Optimizely returns `off` for a disabled flag, which isn't a variation.
  const activeVariation = variation === 'off' ? null : variation;

  return (
    <ExperimentProvider
      experimentName={name}
      experimentVariant={activeVariation}
    >
      {typeof children === 'function' ? children(activeVariation) : children}
    </ExperimentProvider>
  );
};

const ServerSideExperiment = ({
  name,
  children,
}: {
  name: string;
  children: Children;
}) => {
  const variation = useOptimizelyVariation({
    experimentName: name,
    experimentType: ExperimentType.SERVER_SIDE,
  });

  return (
    <ExperimentContent name={name} variation={variation}>
      {children}
    </ExperimentContent>
  );
};

// Shares one decision per experiment between instances, so Optimizely records
// one impression per page, and decides only once activated.
const ClientSideExperiment = ({
  name,
  activate,
  children,
}: {
  name: string;
  activate: boolean;
  children: Children;
}) => {
  const { optimizely, timeout } = use(OptimizelyContext);
  const [variation, setVariation] = useState<string | null>(null);

  useEffect(() => {
    if (!activate || !optimizely) return undefined;

    let cancelled = false;

    decideOnce(optimizely, name, timeout)
      .then(decidedVariation => {
        if (!cancelled) setVariation(decidedVariation);
      })
      // A failed decision leaves the user unbucketed, as a timeout does.
      .catch(() => {
        if (!cancelled) setVariation(null);
      });

    return () => {
      cancelled = true;
    };
  }, [activate, optimizely, name, timeout]);

  return (
    <ExperimentContent name={name} variation={activate ? variation : null}>
      {children}
    </ExperimentContent>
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
  // Optimizely returns a string; narrow it to the registered variations.
  const content = children as Children;

  return EXPERIMENTS[name].type === 'server' ? (
    <ServerSideExperiment name={name}>{content}</ServerSideExperiment>
  ) : (
    <ClientSideExperiment name={name} activate={activate ?? true}>
      {content}
    </ClientSideExperiment>
  );
};

export type { ExperimentName, VariationOf } from './experiments';
export default Experiment;
