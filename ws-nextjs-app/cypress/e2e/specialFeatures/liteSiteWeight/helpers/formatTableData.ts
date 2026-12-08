import roundTo2Decimals from './roundTo2Decimals';

export default (sizes: { url: string; size: number }[]) =>
  sizes.map(({ url, size }) => ({
    Request: url,
    'Request Size (KB)': roundTo2Decimals(size),
  }));
