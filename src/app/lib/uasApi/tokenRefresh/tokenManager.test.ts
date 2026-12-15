import Cookie from 'js-cookie';

import { UasError } from '#app/lib/uasApi';
import onClient from '#app/lib/utilities/onClient';
import refreshTokens from './refreshTokens';
import { isTokenValidFor, refreshTokensIfExpired } from './tokenManager';

jest.mock('js-cookie');
jest.mock('#app/lib/utilities/onClient');
jest.mock('./refreshTokens');

const mockCookieGet = Cookie.get as jest.Mock;
const mockOnClient = onClient as jest.Mock;
const mockRefreshTokens = refreshTokens as jest.Mock;

const TOKEN_EXPIRY_BUFFER_MS = 5 * 60 * 1000; // 5 minutes
const ONE_HOUR_FROM_NOW = Date.now() + 3600 * 1000;
const ONE_HOUR_AGO = Date.now() - 3600 * 1000;
const FOUR_MINUTES_FROM_NOW = Date.now() + 4 * 60 * 1000;

const createTestToken = (expiryMs: number): string => {
  const payload = btoa(JSON.stringify({ 'tkn-exp': expiryMs }));
  return encodeURIComponent(payload);
};

describe('isTokenValidFor', () => {
  it('returns false for an empty token', () => {
    expect(isTokenValidFor(TOKEN_EXPIRY_BUFFER_MS, '')).toBe(false);
  });

  it('returns false for an expired token', () => {
    const expiredToken = createTestToken(ONE_HOUR_AGO);
    expect(isTokenValidFor(TOKEN_EXPIRY_BUFFER_MS, expiredToken)).toBe(false);
  });

  it('returns false for a token expiring within the buffer window', () => {
    const soonExpiringToken = createTestToken(FOUR_MINUTES_FROM_NOW);
    expect(isTokenValidFor(TOKEN_EXPIRY_BUFFER_MS, soonExpiringToken)).toBe(
      false,
    );
  });

  it('returns true for a token with expiry well beyond the buffer', () => {
    const validToken = createTestToken(ONE_HOUR_FROM_NOW);
    expect(isTokenValidFor(TOKEN_EXPIRY_BUFFER_MS, validToken)).toBe(true);
  });
});

describe('refreshTokensIfExpired', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockOnClient.mockReturnValue(true);
    mockRefreshTokens.mockResolvedValue(undefined);
  });

  it('does nothing when not running on the client', async () => {
    mockOnClient.mockReturnValue(false);
    await refreshTokensIfExpired(true);
    expect(mockRefreshTokens).not.toHaveBeenCalled();
  });

  it('does not refresh when ckns_id token is valid and present', async () => {
    const validToken = createTestToken(ONE_HOUR_FROM_NOW);
    mockCookieGet.mockReturnValue(validToken);

    await refreshTokensIfExpired(true);

    expect(mockRefreshTokens).not.toHaveBeenCalled();
  });

  it('triggers refresh when ckns_id cookie is missing', async () => {
    mockCookieGet.mockReturnValue(undefined);

    await refreshTokensIfExpired(true);

    expect(mockRefreshTokens).toHaveBeenCalledTimes(1);
  });

  it('triggers refresh when ckns_id is expired', async () => {
    const expiredToken = createTestToken(ONE_HOUR_AGO);
    mockCookieGet.mockReturnValue(expiredToken);

    await refreshTokensIfExpired(true);

    expect(mockRefreshTokens).toHaveBeenCalledTimes(1);
  });

  it('triggers refresh when ckns_id expires within the buffer window', async () => {
    const soonExpiringToken = createTestToken(FOUR_MINUTES_FROM_NOW);
    mockCookieGet.mockReturnValue(soonExpiringToken);

    await refreshTokensIfExpired(true);

    expect(mockRefreshTokens).toHaveBeenCalledTimes(1);
  });

  it('includes the original error message when the refresh request fails', async () => {
    mockCookieGet.mockReturnValue(undefined);
    mockRefreshTokens.mockRejectedValue(
      new Error('Network error during refresh'),
    );

    await expect(refreshTokensIfExpired(true)).rejects.toThrow(
      'Network error during refresh',
    );
  });

  describe('when isRefreshAvailable is false or undefined', () => {
    it('does not call refresh and resolves when token is still valid', async () => {
      const validToken = createTestToken(ONE_HOUR_FROM_NOW);
      mockCookieGet.mockReturnValue(validToken);

      await refreshTokensIfExpired(false);
      await refreshTokensIfExpired(undefined as unknown as boolean);

      expect(mockRefreshTokens).not.toHaveBeenCalled();
    });

    it('throws a UasError(401) when token is invalid and refresh is unavailable', async () => {
      mockCookieGet.mockReturnValue(undefined);

      const error = await refreshTokensIfExpired(false).catch(e => e);
      expect(error).toBeInstanceOf(UasError);
      expect(error.status).toBe(401);
    });

    it('throws a UasError(401) when token is expired and refresh is unavailable', async () => {
      const expiredToken = createTestToken(ONE_HOUR_AGO);
      mockCookieGet.mockReturnValue(expiredToken);

      const error = await refreshTokensIfExpired(false).catch(e => e);
      expect(error).toBeInstanceOf(UasError);
      expect(error.status).toBe(401);
    });
  });
});
