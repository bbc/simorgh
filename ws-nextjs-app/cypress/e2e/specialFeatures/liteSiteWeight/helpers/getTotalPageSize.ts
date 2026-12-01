import getPageSizeInKB from './getPageSizeInKB';
import roundTo2Decimals from './roundTo2Decimals';

export default (requests, headers: Record<string, string> = {}) => {
  let totalSize = 0;
  const requestSizes = [];

  // eslint-disable-next-line cypress/unsafe-to-chain-command
  return cy
    .wrap(requests)
    .then(capturedRequests => {
      expect(
        capturedRequests,
        'Expected Lite page GET requests to be captured',
      ).to.have.length.greaterThan(0);
    })
    .each(({ url, isCompressed, contentLength, contentType }) => {
      if (contentLength) {
        requestSizes.push({ url, size: contentLength, contentType });
        totalSize += contentLength;
      } else {
        getPageSizeInKB(url, isCompressed, headers).then(size => {
          requestSizes.push({ url, size, contentType });
          totalSize += size;
        });
      }
    })
    .then(() => {
      return { totalSize: roundTo2Decimals(totalSize), requestSizes };
    });
};
