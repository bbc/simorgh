import { setGlobalDispatcher, Agent } from 'undici';
import { createSecureContext, rootCertificates } from 'tls';
import getCert from './certs';

let agentPromise: Promise<Agent> | null = null;

const createAgent = async () => {
  const { certChain, key, ca } = await getCert();

  const agent = new Agent({
    connect: {
      keepAlive: true,
      secureContext: createSecureContext({
        cert: certChain,
        key,
        // Setting `ca` replaces Node's default trust store, so include the
        // default root CAs too. Once this agent is the global dispatcher,
        // requests to services that don't use the BBC CA still verify
        // against public CAs.
        ca: [...rootCertificates, ca],
      }),
    },
  });

  // Node's built-in fetch ignores an `agent` option and can't take this agent
  // as a `dispatcher` (its bundled undici has a different Dispatcher API), so
  // the agent only takes effect as the global dispatcher.
  setGlobalDispatcher(agent);

  return agent;
};

/**
 * Returns the mTLS agent for requests to services that require client
 * certificates, and installs it as undici's global dispatcher on first use.
 * TLS certificates are verified for every request.
 *
 * The in-flight promise is memoised, so concurrent first calls share a single
 * certificate load and agent. A failed load is not memoised, so the next call
 * retries.
 */
const getAgent = (): Promise<Agent> => {
  if (!agentPromise) {
    agentPromise = createAgent().catch(error => {
      agentPromise = null;
      throw error;
    });
  }

  return agentPromise;
};

export default getAgent;
