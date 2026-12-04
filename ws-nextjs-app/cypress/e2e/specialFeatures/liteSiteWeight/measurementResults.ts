import { PageTypes } from '#app/models/types/global';

export type LiteSiteMeasurement = {
  path: string;
  pageType: PageTypes;
  localPageWeight: number;
  livePageWeight: number;
  localRequestCount: number;
  liveRequestCount: number;
  localBeaconCount: number;
  localBeaconSize: number;
};

export const measurements: LiteSiteMeasurement[] = [];
