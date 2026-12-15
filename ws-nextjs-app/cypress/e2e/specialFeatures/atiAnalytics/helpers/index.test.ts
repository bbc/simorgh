import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  jest,
} from '@jest/globals';

jest.mock('../../../../support/config/envs', () => ({
  __esModule: true,
  default: { resonanceBagUrl: 'https://bag.test.api.bbc.co.uk' },
}));

const { findResonancePageViewEvent, interceptResonancePageViewBeacons } =
  jest.requireActual<typeof import('.')>('.');

type InterceptedRequest = {
  body: unknown;
  alias?: string;
  reply: ReturnType<typeof jest.fn>;
};

const intercept = jest.fn(
  (
    _method: string,
    _url: RegExp,
    _handler: (request: InterceptedRequest) => void,
  ) => ({ as: jest.fn() }),
);
const on = jest.fn(
  (_event: string, _handler: (error: Error) => never) => undefined,
);

const componentPayload = {
  bag_metadata: { event_category: 'viewability' },
  events: [{ event_name: 'most-read.view' }],
};
const pageViewEvent = {
  event_name: 'page.display',
  content_type: 'list-datadriven',
};
const pageViewPayload = {
  bag_metadata: { event_category: 'page-view' },
  events: [pageViewEvent],
};

describe('Resonance page-view interception', () => {
  beforeEach(() => {
    Object.defineProperty(globalThis, 'cy', {
      configurable: true,
      value: { intercept, on },
    });
  });

  afterEach(() => {
    Reflect.deleteProperty(globalThis, 'cy');
    jest.clearAllMocks();
  });

  it('ignores a component request arriving before the page-view request', () => {
    interceptResonancePageViewBeacons();
    const handleRequest = intercept.mock.calls[0][2];
    const componentRequest: InterceptedRequest = {
      body: componentPayload,
      reply: jest.fn(),
    };
    const pageViewRequest: InterceptedRequest = {
      body: pageViewPayload,
      reply: jest.fn(),
    };

    handleRequest(componentRequest);
    handleRequest(pageViewRequest);

    expect(componentRequest.alias).toBeUndefined();
    expect(pageViewRequest.alias).toBe('resonance-page-view');
    expect(componentRequest.reply).toHaveBeenCalledWith({ statusCode: 200 });
    expect(pageViewRequest.reply).toHaveBeenCalledWith({ statusCode: 200 });
  });

  it.each([pageViewPayload, JSON.stringify(pageViewPayload)])(
    'recognises a page view in an object or JSON request body',
    body => {
      interceptResonancePageViewBeacons();
      const request: InterceptedRequest = { body, reply: jest.fn() };

      intercept.mock.calls[0][2](request);

      expect(request.alias).toBe('resonance-page-view');
      expect(findResonancePageViewEvent(body)).toEqual(pageViewEvent);
    },
  );

  it('finds the page view when it is not the first event in a batch', () => {
    const body = {
      ...pageViewPayload,
      events: [...componentPayload.events, pageViewEvent],
    };
    interceptResonancePageViewBeacons();
    const request: InterceptedRequest = { body, reply: jest.fn() };

    intercept.mock.calls[0][2](request);

    expect(request.alias).toBe('resonance-page-view');
    expect(findResonancePageViewEvent(body)).toBe(pageViewEvent);
  });

  it('still selects a page view missing content_type so validation can fail', () => {
    const event = { event_name: 'page.display' };
    const body = { ...pageViewPayload, events: [event] };
    interceptResonancePageViewBeacons();
    const request: InterceptedRequest = { body, reply: jest.fn() };

    intercept.mock.calls[0][2](request);

    expect(request.alias).toBe('resonance-page-view');
    expect(findResonancePageViewEvent(body)).toBe(event);
  });

  it('includes received event categories and names without dumping payloads', () => {
    interceptResonancePageViewBeacons();
    intercept.mock.calls[0][2]({
      body: { ...componentPayload, privateField: 'do not log' },
      reply: jest.fn(),
    });
    const error = new Error('Timed out waiting for resonance-page-view');

    expect(() => on.mock.calls[0][1](error)).toThrow(error);
    expect(error.message).toContain(
      '[{"category":"viewability","eventNames":["most-read.view"]}]',
    );
    expect(error.message).not.toContain('do not log');
  });

  it('reports an empty request list when no Resonance request was received', () => {
    interceptResonancePageViewBeacons();
    const error = new Error('Timed out waiting for resonance-page-view');

    expect(() => on.mock.calls[0][1](error)).toThrow(error);
    expect(error.message).toContain(
      'Resonance requests received (category/event names): []',
    );
  });
});
