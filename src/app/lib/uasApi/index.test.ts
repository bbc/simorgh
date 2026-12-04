import Cookie from 'js-cookie';

import { getEnvConfig } from '../utilities/getEnvConfig';
import uasApiRequest, { UasError } from './index';
import { refreshTokensIfExpired } from './tokenRefresh/tokenManager';

jest.mock('js-cookie');
jest.mock('../utilities/getEnvConfig');
jest.mock('./tokenRefresh/tokenManager');

global.fetch = jest.fn();

const mockCookie = Cookie as jest.Mocked<typeof Cookie>;
const mockGetEnvConfig = getEnvConfig as jest.MockedFunction<
  typeof getEnvConfig
>;

describe('uasApiRequest', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Default mock setup: both cookie and API key are present
    (mockCookie.get as jest.Mock).mockReturnValue('mocked-token');
    mockGetEnvConfig.mockReturnValue({
      SIMORGH_UAS_PUBLIC_API_KEY: 'mocked-api-key',
    } as ReturnType<typeof getEnvConfig>);
    // Mock refreshTokensIfExpired to resolve successfully by default
    (refreshTokensIfExpired as jest.Mock).mockResolvedValue(undefined);
  });

  it('should make a GET request with correct headers and URL', async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ success: true }),
    });

    const activityType = 'favourites';
    const response = await uasApiRequest('GET', activityType, {
      isRefreshAvailable: true,
    });

    expect(global.fetch).toHaveBeenCalledWith(
      `https://activity.test.api.bbc.com/my/${activityType}`,
      expect.objectContaining({
        method: 'GET',
        headers: expect.objectContaining({
          'X-API-Key': 'mocked-api-key',
        }),
      }),
    );

    const data = await response.json();
    expect(data).toEqual({ success: true });
  });

  it('should make a POST request with correct body and headers', async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ success: true }),
    });

    const activityType = 'favourites';
    const body = {
      activityType: 'favourites' as const,
      metaData: { key: 'value' },
    };

    const response = await uasApiRequest('POST', activityType, {
      body,
      isRefreshAvailable: true,
    });

    expect(global.fetch).toHaveBeenCalledWith(
      `https://activity.test.api.bbc.com/my/${activityType}`,
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          'X-API-Key': 'mocked-api-key',
          'Content-Type': 'application/json',
        }),
        body: JSON.stringify(body),
      }),
    );

    const data = await response.json();
    expect(data).toEqual({ success: true });
  });

  it('should make a DELETE request with correct URL and headers', async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
    });

    const activityType = 'favourites';
    const globalId = '12345';

    await uasApiRequest('DELETE', activityType, {
      globalId,
      isRefreshAvailable: true,
    });

    expect(global.fetch).toHaveBeenCalledWith(
      `https://activity.test.api.bbc.com/my/${activityType}/${encodeURIComponent(globalId)}`,
      expect.objectContaining({
        method: 'DELETE',
        headers: expect.objectContaining({
          'X-API-Key': 'mocked-api-key',
        }),
      }),
    );
  });

  it('should throw a UasError with the response status for failed requests', async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: false,
      status: 500,
      statusText: 'Internal Server Error',
    });

    const activityType = 'favourites';

    const error = await uasApiRequest('GET', activityType, {
      isRefreshAvailable: true,
    }).catch(e => e);

    expect(error).toBeInstanceOf(UasError);
    expect(error.status).toBe(500);
    expect(error.message).toBe('UAS request failed with status 500');
  });

  it('should capture the service key and message from a JSON error response body', async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: false,
      status: 500,
      statusText: 'Internal Server Error',
      clone: () => ({
        text: () =>
          Promise.resolve(
            JSON.stringify({
              key: 'unknownTokenKey',
              message: 'An unknown error occurred.',
            }),
          ),
      }),
    });

    const error = await uasApiRequest('GET', 'favourites', {
      isRefreshAvailable: true,
    }).catch(e => e);

    expect(error).toBeInstanceOf(UasError);
    expect(error.code).toBe('unknownTokenKey');
    expect(error.serviceMessage).toBe('An unknown error occurred.');
  });

  it('should capture a plain-text error response body as the service message', async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: false,
      status: 400,
      statusText: 'Bad Request',
      clone: () => ({
        text: () =>
          Promise.resolve(
            'myactivity.favourites.invalidRequestParam : resourceType -> is invalid.',
          ),
      }),
    });

    const error = await uasApiRequest('GET', 'favourites', {
      isRefreshAvailable: true,
    }).catch(e => e);

    expect(error).toBeInstanceOf(UasError);
    expect(error.code).toBeUndefined();
    expect(error.serviceMessage).toBe(
      'myactivity.favourites.invalidRequestParam : resourceType -> is invalid.',
    );
  });

  it('should capture the code and description from a documented validation/auth error response body', async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: false,
      status: 400,
      statusText: 'Bad Request',
      clone: () => ({
        text: () =>
          Promise.resolve(
            JSON.stringify({
              errors: [
                {
                  code: 'myactivity.favourites.invalidRequestParam',
                  description: 'resourceDomain -> may not be null',
                },
              ],
            }),
          ),
      }),
    });

    const error = await uasApiRequest('GET', 'favourites', {
      isRefreshAvailable: true,
    }).catch(e => e);

    expect(error).toBeInstanceOf(UasError);
    expect(error.code).toBe('myactivity.favourites.invalidRequestParam');
    expect(error.serviceMessage).toBe('resourceDomain -> may not be null');
  });

  it('should throw an error when API key is missing', async () => {
    // Mock the scenario where the API key is not configured
    (mockCookie.get as jest.Mock).mockReturnValue('mocked-token');
    mockGetEnvConfig.mockReturnValue({
      SIMORGH_UAS_PUBLIC_API_KEY: undefined,
    } as unknown as ReturnType<typeof getEnvConfig>);

    const activityType = 'favourites';

    await expect(
      uasApiRequest('GET', activityType, { isRefreshAvailable: true }),
    ).rejects.toThrow('Missing UAS public API key');

    // Verify that fetch was never called since authentication failed
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it('should throw an error when refreshTokensIfExpired fails', async () => {
    (refreshTokensIfExpired as jest.Mock).mockRejectedValue(
      new Error('Token refresh failed'),
    );

    const activityType = 'favourites';

    await expect(
      uasApiRequest('GET', activityType, { isRefreshAvailable: true }),
    ).rejects.toThrow('Token refresh failed');

    // Verify that fetch was never called since token validation failed
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it('should always call refreshTokensIfExpired, passing isRefreshAvailable', async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ success: true }),
    });

    await uasApiRequest('GET', 'favourites', { isRefreshAvailable: false });
    expect(refreshTokensIfExpired).toHaveBeenCalledWith(false);

    (refreshTokensIfExpired as jest.Mock).mockClear();

    await uasApiRequest('GET', 'favourites', { isRefreshAvailable: true });
    expect(refreshTokensIfExpired).toHaveBeenCalledWith(true);
  });
});
