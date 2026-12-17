export {};

declare global {
  interface Window {
    _comscore?: {
      c1: string;
      c2: string;
      // eslint-disable-next-line camelcase -- Comscore's API uses this name.
      cs_ucfr: string;
    }[];
  }
}
