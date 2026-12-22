import removeSensitiveHeaders from '.';

describe('removeSensitiveHeaders', () => {
  const originalSensitiveHeaders = process.env.SENSITIVE_HTTP_HEADERS;
  beforeEach(() => {
    process.env.SENSITIVE_HTTP_HEADERS = '';
  });

  afterAll(() => {
    if (originalSensitiveHeaders === undefined) {
      delete process.env.SENSITIVE_HTTP_HEADERS;
    } else {
      process.env.SENSITIVE_HTTP_HEADERS = originalSensitiveHeaders;
    }
  });

  it('retains headers without crashing when the sensitive-header list is unset', () => {
    delete process.env.SENSITIVE_HTTP_HEADERS;
    expect(removeSensitiveHeaders({ accept: 'text/html' })).toEqual({
      accept: 'text/html',
    });
  });

  it('should return an empty object if headers is undefined', () => {
    const headers = undefined;
    const result = removeSensitiveHeaders(headers);
    expect(result).toEqual({});
  });

  it('should remove sensitive headers from headers object', () => {
    process.env.SENSITIVE_HTTP_HEADERS = 'Authorization, Cookie';

    const headers = {
      Authorization: 'Bearer token',
      Cookie: 'cookie',
      'X-Forwarded-For': '',
    };

    const result = removeSensitiveHeaders(headers);

    expect(result).toEqual({ 'X-Forwarded-For': '' });
  });
});
