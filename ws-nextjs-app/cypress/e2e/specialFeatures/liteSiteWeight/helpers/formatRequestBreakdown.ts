import roundTo2Decimals from './roundTo2Decimals';

type RequestSize = { url: string; size: number; contentType?: string };

const getResourceType = (contentType = '') => {
  if (contentType.includes('html')) return 'HTML';
  if (contentType.includes('javascript')) return 'JavaScript';
  if (contentType.includes('css')) return 'CSS';
  if (contentType.includes('image')) return 'Image';
  if (contentType.includes('font')) return 'Font';
  return 'Other';
};

export const formatRequestsWithType = (requestSizes: RequestSize[]) =>
  requestSizes.map(({ url, size, contentType }) => ({
    Request: url,
    Type: getResourceType(contentType),
    'Request Size (KB)': roundTo2Decimals(size),
  }));

export const formatSizeByType = (requestSizes: RequestSize[]) => {
  const totalsByType = requestSizes.reduce<
    Record<string, { requests: number; size: number }>
  >((totals, { size, contentType }) => {
    const type = getResourceType(contentType);
    const current = totals[type] ?? { requests: 0, size: 0 };

    return {
      ...totals,
      [type]: { requests: current.requests + 1, size: current.size + size },
    };
  }, {});

  return Object.entries(totalsByType).map(([type, { requests, size }]) => ({
    Type: type,
    Requests: requests,
    'Size (KB)': roundTo2Decimals(size),
  }));
};
