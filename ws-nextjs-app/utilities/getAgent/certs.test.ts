import { promises as fs } from 'fs';
import getCert from './certs';

describe('getCert', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.replaceProperty(process, 'env', {
      ...originalEnv,
      CA_PATH: '/test/ca',
      CERT_CHAIN_PATH: '/test/cert',
      KEY_PATH: '/test/key',
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('loads the configured certificate files', async () => {
    const readFile = jest
      .spyOn(fs, 'readFile')
      .mockImplementation(async path => {
        if (path === '/test/ca') return 'ca';
        if (path === '/test/cert') return 'cert';
        if (path === '/test/key') return 'key';
        throw new Error('unexpected path');
      });

    await expect(getCert()).resolves.toEqual({
      ca: 'ca',
      certChain: 'cert',
      key: 'key',
    });
    expect(readFile).toHaveBeenCalledWith('/test/ca', 'UTF-8');
    expect(readFile).toHaveBeenCalledWith('/test/cert', 'UTF-8');
    expect(readFile).toHaveBeenCalledWith('/test/key', 'UTF-8');
  });

  it.each([
    ['', 'cert', 'key', 'No valid CA Bundle found'],
    ['ca', '', 'key', 'No valid Public Key Chain found'],
    ['ca', 'cert', '', 'No valid Private Key found'],
  ])('rejects missing certificate material', async (ca, cert, key, message) => {
    jest
      .spyOn(fs, 'readFile')
      .mockResolvedValueOnce(ca)
      .mockResolvedValueOnce(cert)
      .mockResolvedValueOnce(key);
    await expect(getCert()).rejects.toThrow(message);
  });

  it('reports read failures', async () => {
    jest.spyOn(fs, 'readFile').mockRejectedValue(new Error('read failed'));
    await expect(getCert()).rejects.toThrow(
      'Error loading certificate: Error: read failed',
    );
  });
});
