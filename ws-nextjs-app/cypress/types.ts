import { PageTypes, Services, Variants } from '#app/models/types/global';

export type ServiceParametersType = {
  service: Services;
  variant?: Variants;
  pageType?: PageTypes;
  path?: string;
  isAmp?: boolean;
  otherVariant?: Variants;
  headers?: Record<string, string>;
};
