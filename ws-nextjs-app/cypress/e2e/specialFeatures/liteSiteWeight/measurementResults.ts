import { PageTypes } from '#app/models/types/global';

export type LiteSiteMeasurement = {
  path: string;
  pageType: PageTypes;
  localPageWeight: number;
  livePageWeight: number;
  localRequestCount: number;
  liveRequestCount: number;
};

export const measurements: LiteSiteMeasurement[] = [];
