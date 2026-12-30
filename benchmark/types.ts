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

export type PageResult = {
  page: string;
  rounds: Round[];
  sizes: PerVersion<PageSizes>;
};
