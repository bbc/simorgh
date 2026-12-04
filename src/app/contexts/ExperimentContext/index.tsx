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
