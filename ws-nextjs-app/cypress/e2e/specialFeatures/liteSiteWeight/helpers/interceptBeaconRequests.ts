import roundTo2Decimals from './roundTo2Decimals';

export type BeaconRequest = {
  method: string;
  url: string;
  size: number;
  events: string[];
};

const parseBody = (body: unknown) => {
  if (typeof body !== 'string') return body;

  try {
    return JSON.parse(body);
  } catch {
    return undefined;
  }
};

type ResonanceEvent = {
  event?: { action?: string; subcategory?: string };
};

type ResonancePayload = {
  // eslint-disable-next-line camelcase
  bag_metadata?: { event_category?: string };
  events?: ResonanceEvent[];
};

const describeEvent = (
  { event }: ResonanceEvent,
  eventCategory = 'unknown',
) => {
  const detail = [event?.action, event?.subcategory].filter(Boolean).join('/');

  return detail ? `${eventCategory}: ${detail}` : eventCategory;
};

const getEventNames = (body: unknown) => {
  const payload = parseBody(body) as ResonancePayload | undefined;
  const eventCategory = payload?.bag_metadata?.event_category;
  const events = payload?.events ?? [];

  return events.length
    ? events.map(event => describeEvent(event, eventCategory))
    : [eventCategory ?? 'unknown'];
};

// Beacons (POST/PUT, e.g. navigator.sendBeacon or fetch with keepalive) only report
// upload size here; responses are not counted as they are normally empty.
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
      events: getEventNames(request.body),
    });
  });
};

export const formatBeaconData = (
  beaconRequests: BeaconRequest[],
  requestsOnLoad: number,
) =>
  beaconRequests.map(({ method, url, size, events }, index) => ({
    Phase: index < requestsOnLoad ? 'on load' : 'after scroll',
    Method: method,
    Request: url,
    Events: events.join(', '),
    'Request Size (KB)': roundTo2Decimals(size),
  }));
