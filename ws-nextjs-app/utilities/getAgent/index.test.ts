jest.mock('undici', () => ({
  Agent: jest.fn(),
  setGlobalDispatcher: jest.fn(),
}));

jest.mock('tls', () => ({
  rootCertificates: ['defaultRootCa'],
  createSecureContext: jest.fn().mockReturnValue({
    context: {
      ca: 'someCa',
      cert: 'someCert',
      key: 'someKey',
    },
  }),
}));

jest.mock('./certs');

const mockCerts = {
  ca: 'someCa',
  certChain: 'someCert',
  key: 'someKey',
};

// Each test loads a fresh copy of the module so the memoised agent is reset.
// The mocks must be re-imported too, as resetModules gives them new instances.
const loadModules = async () => {
  const { Agent, setGlobalDispatcher } = await import('undici');
  const { default: getCerts } = await import('./certs');
  (getCerts as jest.Mock).mockResolvedValue(mockCerts);
  const { default: getAgent } = await import('.');

  return { Agent, setGlobalDispatcher, getCerts, getAgent };
};

describe('getAgent', () => {
  beforeEach(() => {
    jest.resetModules();
    jest.clearAllMocks();
  });

  it('should only call for the certificate once, then store in memo', async () => {
    const { Agent, getCerts, getAgent } = await loadModules();
    const { createSecureContext } = await import('tls');

    await getAgent();
    await getAgent();

    expect(getCerts).toHaveBeenCalledTimes(1);
    expect(Agent).toHaveBeenCalledTimes(1);
    expect(Agent).toHaveBeenCalledWith({
      connect: {
        keepAlive: true,
        secureContext: {
          context: {
            ca: 'someCa',
            cert: 'someCert',
            key: 'someKey',
          },
        },
      },
    });
    expect(createSecureContext).toHaveBeenCalledWith({
      cert: 'someCert',
      key: 'someKey',
      ca: ['defaultRootCa', 'someCa'],
    });
  });

  it('should not turn off TLS certificate verification', async () => {
    const { Agent, getAgent } = await loadModules();

    await getAgent();

    const [{ connect }] = (Agent as unknown as jest.Mock).mock.calls[0];
    expect(connect).not.toHaveProperty('rejectUnauthorized');
  });

  it('should resolve to the agent on the first and subsequent calls', async () => {
    const { Agent, getAgent } = await loadModules();

    const first = await getAgent();
    const second = await getAgent();

    expect(first).toBeInstanceOf(Agent);
    expect(second).toBe(first);
  });

  it('should share a single certificate load between concurrent first calls', async () => {
    const { Agent, getCerts, getAgent } = await loadModules();

    const [first, second] = await Promise.all([getAgent(), getAgent()]);

    expect(getCerts).toHaveBeenCalledTimes(1);
    expect(Agent).toHaveBeenCalledTimes(1);
    expect(second).toBe(first);
  });

  it('should install the agent as the global dispatcher once', async () => {
    const { setGlobalDispatcher, getAgent } = await loadModules();

    const agent = await getAgent();
    await getAgent();

    expect(setGlobalDispatcher).toHaveBeenCalledTimes(1);
    expect(setGlobalDispatcher).toHaveBeenCalledWith(agent);
  });

  it('should retry loading certificates after a failure', async () => {
    const { Agent, getCerts, getAgent } = await loadModules();
    (getCerts as jest.Mock).mockRejectedValueOnce(new Error('no certs'));

    await expect(getAgent()).rejects.toThrow('no certs');
    await expect(getAgent()).resolves.toBeInstanceOf(Agent);

    expect(getCerts).toHaveBeenCalledTimes(2);
  });
});
