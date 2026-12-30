import { createContext, PropsWithChildren, use, useMemo } from 'react';

export type ExperimentContextProps = {
  experimentName: string;
  experimentVariant: string;
} | null;

/** The experiment the surrounding UI is rendered under, read by trackers. */
export const ExperimentContext = createContext<ExperimentContextProps>(null);

type ExperimentProviderProps = {
  experimentName: string;
  experimentVariant?: string | null;
};

const isActiveVariant = (variant?: string | null): variant is string =>
  Boolean(variant) && variant !== 'off';

export const ExperimentProvider = ({
  experimentName,
  experimentVariant,
  children,
}: PropsWithChildren<ExperimentProviderProps>) => {
  const outerExperiment = use(ExperimentContext);

  // When not bucketed, keep any outer experiment: this UI is still part of it.
  const value = useMemo(
    () =>
      isActiveVariant(experimentVariant)
        ? { experimentName, experimentVariant }
        : outerExperiment,
    [experimentName, experimentVariant, outerExperiment],
  );

  return <ExperimentContext value={value}>{children}</ExperimentContext>;
};

type DirectExperimentDetails = {
  experimentName?: string;
  experimentVariant?: string | null;
  sendOptimizelyEvents?: boolean;
};

/**
 * The nearest <Experiment> wins, and its trackers always send Optimizely
 * events. Outside one, the details passed to the tracker are used as before.
 */
export const getExperimentAttribution = (
  experiment: ExperimentContextProps,
  direct: DirectExperimentDetails = {},
): DirectExperimentDetails =>
  experiment ? { ...experiment, sendOptimizelyEvents: true } : direct;
