import { ReactNode, use, useEffect, useState } from 'react';
import { OptimizelyContext } from '@optimizely/react-sdk';
import useOptimizelyVariation, {
  ExperimentType,
} from '#app/hooks/useOptimizelyVariation';
import { ExperimentProvider } from '#app/contexts/ExperimentContext';
import decideOnce from './decideOnce';
import { ExperimentName, VariationOf } from './experiments';

type Children = ReactNode | ((variation: string | null) => ReactNode);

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

const ExperimentContent = ({
  name,
  variation,
  children,
}: {
  name: string;
  variation: string | null;
  children: Children;
}) => (
  <ExperimentProvider experimentName={name} experimentVariant={variation}>
    {typeof children === 'function' ? children(variation) : children}
  </ExperimentProvider>
);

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

    decideOnce(optimizely, name, timeout).then(decidedVariation => {
      if (!cancelled) setVariation(decidedVariation);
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
  type,
  activate,
  children,
}: Props<Name>) => {
  // Optimizely returns a string; narrow it to the registered variations.
  const content = children as Children;

  return type === ExperimentType.SERVER_SIDE ? (
    <ServerSideExperiment name={name}>{content}</ServerSideExperiment>
  ) : (
    <ClientSideExperiment name={name} activate={activate ?? true}>
      {content}
    </ClientSideExperiment>
  );
};

export type { ExperimentName, VariationOf } from './experiments';
export { ExperimentType };
export default Experiment;
