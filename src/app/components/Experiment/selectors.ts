// Imported by the Next.js server and the client bundle, so keep this file
// free of React and Node imports.
import type { PageTypes, Services } from '#app/models/types/global';
import { EXPERIMENTS, ExperimentName } from './experiments';

export type ServerSideExperimentConfig = {
  name: ExperimentName;
  services: readonly Services[];
  pageTypes: readonly PageTypes[];
};

// Read on each call rather than once, so tests can swap the registry.
const entries = () =>
  Object.entries(EXPERIMENTS) as [
    ExperimentName,
    (typeof EXPERIMENTS)[ExperimentName],
  ][];

/** Server-side experiments, with where to forward their `mvt-*` headers. */
export const getServerSideExperimentConfigs = () =>
  entries().flatMap(([name, config]): ServerSideExperimentConfig[] =>
    config.type === 'server'
      ? [{ name, services: config.services, pageTypes: config.pageTypes }]
      : [],
  );

/** Whether to forward the `mvt-*` header for an experiment on this page. */
export const isServerSideExperimentEnabled = ({
  name,
  service,
  pageType,
}: {
  name: string;
  service: Services;
  pageType: PageTypes;
}) =>
  getServerSideExperimentConfigs().some(
    config =>
      config.name === name &&
      config.services.includes(service) &&
      config.pageTypes.includes(pageType),
  );

/** Experiments that collect Optimizely page metrics on this page type. */
export const getPageMetricsExperiments = (
  pageType: PageTypes,
): ExperimentName[] =>
  entries()
    .filter(([, config]) =>
      (
        ('pageMetrics' in config ? config.pageMetrics : []) as PageTypes[]
      ).includes(pageType),
    )
    .map(([name]) => name);
