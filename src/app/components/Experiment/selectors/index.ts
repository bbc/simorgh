// Imported by both the server and the client bundle, so don't add Node-only imports.
import type { PageTypes, Services } from '#app/models/types/global';
import { EXPERIMENTS, ExperimentConfig, ExperimentName } from '../experiments';

// EXPERIMENTS typed loosely, so it can be indexed by any string, e.g. an mvt-* header name.
const registry: Partial<Record<string, ExperimentConfig>> = EXPERIMENTS;

/** Whether to forward the `mvt-*` header for an experiment on this page. */
export const isServerSideExperimentEnabled = ({
  name,
  service,
  pageType,
}: {
  name: string;
  service: Services;
  pageType: PageTypes;
}) => {
  const config = registry[name];

  return (
    config?.type === 'server' &&
    config.services.includes(service) &&
    config.pageTypes.includes(pageType)
  );
};

/** Experiments that collect Optimizely page metrics on this page type. */
export const getPageMetricsExperiments = (pageType: PageTypes) =>
  (Object.keys(EXPERIMENTS) as ExperimentName[]).filter(name =>
    registry[name]?.pageTypesForMetrics?.includes(pageType),
  );
