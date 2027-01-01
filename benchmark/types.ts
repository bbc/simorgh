export type Platform = 'canonical' | 'amp' | 'lite' | 'app';

export type Version = 'base' | 'head';

export type PerVersion<T> = Record<Version, T>;

export type Round = {
  session: number;
  cpu: PerVersion<number>;
  latency: PerVersion<number>;
};

export type PageSizes = {
  js: number;
  css: number;
  html: number;
};

export type BuildSizes = {
  js: number;
  lambdaPackage: number;
};

export type BrowserMetrics = {
  requests: number;
  images: number;
  layoutShift: number;
  blockingTime: number;
  mainThreadTime: number;
};

export type BrowserLoad = BrowserMetrics & { errors: string[] };

export type BrowserResult = {
  name: string;
  path: string;
  rounds: PerVersion<BrowserLoad>[];
};

export type PageResult = {
  url: string;
  rounds: Round[];
  sizes: PerVersion<PageSizes>;
};
