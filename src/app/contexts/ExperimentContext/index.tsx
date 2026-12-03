import { createContext, PropsWithChildren, use, useMemo } from 'react';

export type ExperimentAttribution = {
  experimentName: string;
  experimentVariant: string;
};

export type ExperimentContextProps =
  | (ExperimentAttribution & {
      /** Outer experiments the user is also in, nearest first. */
      additionalExperimentAttributions?: ExperimentAttribution[];
    })
  | null;

/** The experiment the surrounding UI is rendered under, read by trackers. */
export const ExperimentContext = createContext<ExperimentContextProps>(null);

type ExperimentProviderProps = {
  experimentName: string;
  experimentVariant?: string | null;
};

const isActiveVariant = (variant?: string | null): variant is string =>
  Boolean(variant) && variant !== 'off';

const getOuterAttributions = (
  outerExperiment: ExperimentContextProps,
): ExperimentAttribution[] =>
  outerExperiment
    ? [
        {
          experimentName: outerExperiment.experimentName,
          experimentVariant: outerExperiment.experimentVariant,
        },
        ...(outerExperiment.additionalExperimentAttributions ?? []),
      ]
    : [];

export const ExperimentProvider = ({
  experimentName,
  experimentVariant,
  children,
}: PropsWithChildren<ExperimentProviderProps>) => {
  const outerExperiment = use(ExperimentContext);

  // When not bucketed, keep any outer experiment: this UI is still part of it.
  const value = useMemo(() => {
    if (!isActiveVariant(experimentVariant)) return outerExperiment;

    const additionalExperimentAttributions = getOuterAttributions(
      outerExperiment,
    ).filter(outer => outer.experimentName !== experimentName);

    return {
      experimentName,
      experimentVariant,
      ...(additionalExperimentAttributions.length > 0 && {
        additionalExperimentAttributions,
      }),
    };
  }, [experimentName, experimentVariant, outerExperiment]);

  return <ExperimentContext value={value}>{children}</ExperimentContext>;
};
