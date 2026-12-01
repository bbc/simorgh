import roundTo2Decimals from './roundTo2Decimals';

export type BeaconRequest = { method: string; url: string; size: number };

// Beacons (POST/PUT, e.g. navigator.sendBeacon) only report upload size here;
// responses are not counted as they are normally empty.
export default (beaconRequests: BeaconRequest[]) => {
  cy.intercept({ method: /^(POST|PUT)$/, url: '**' }, request => {
    const contentLength = request.headers['content-length'];
    const size = contentLength
      ? parseFloat(`${contentLength}`) / 1024
      : new Blob([JSON.stringify(request.body ?? '')]).size / 1024;

    beaconRequests.push({
      method: request.method,
      url: request.url,
      size,
    });
  });
};

export const formatBeaconData = (beaconRequests: BeaconRequest[]) =>
  beaconRequests.map(({ method, url, size }) => ({
    Method: method,
    Request: url,
    'Request Size (KB)': roundTo2Decimals(size),
  }));
