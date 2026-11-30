import { createContext, PropsWithChildren, useMemo } from 'react';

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
  // Provide null when not bucketed, so an outer experiment can't leak in.
  const value = useMemo(
    () =>
      isActiveVariant(experimentVariant)
        ? { experimentName, experimentVariant }
        : null,
    [experimentName, experimentVariant],
  );

  return <ExperimentContext value={value}>{children}</ExperimentContext>;
};
