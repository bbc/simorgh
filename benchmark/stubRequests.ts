// Preloaded into each server so that pages never wait for, or depend on, real services.
// The account config is a copy of https://idcta.test.api.bbc.com/idcta/config.
const ACCOUNT_CONFIG = {
  'id-availability': 'GREEN',
  availability: {
    refresh: 'GREEN',
    signin: 'GREEN',
    profileCreation: 'GREEN',
    profileDeletion: 'GREEN',
    authOptions: 'GREEN',
    magicLinkJourney: 'GREEN',
    companionAppAuth: 'GREEN',
    alexaLinking: 'GREEN',
    magicLinkVerify: 'GREEN',
    magicLinkAuth: 'GREEN',
    accountLinking: 'GREEN',
    socialApple: 'GREEN',
    socialGoogle: 'GREEN',
    userPatch: 'GREEN',
  },
  unavailable_url: 'https://account.test.bbc.com/account/error',
  signin_url: 'https://session.test.bbc.com/session',
  register_url: 'https://session.test.bbc.com/session?action=register',
  settings_url: 'https://account.test.bbc.com/account/settings',
  signout_url: 'https://account.test.bbc.com/signout',
  foryou_url: 'https://www.test.bbc.com/foryou',
  identity: { idSignedInCookieName: 'ckns_id' },
};

const LOCAL_HOSTS = ['127.0.0.1', 'localhost'];
const originalFetch = globalThis.fetch;

globalThis.fetch = async (input, init) => {
  const { hostname, pathname, href } = new URL(
    input instanceof Request ? input.url : input,
  );

  if (LOCAL_HOSTS.includes(hostname)) return originalFetch(input, init);
  if (pathname === '/idcta/config') return Response.json(ACCOUNT_CONFIG);

  // The app handles failed requests itself, so this would otherwise go unnoticed
  console.error(`Unexpected request to ${href}`);
  throw new Error(`The benchmark blocked a request to ${href}`);
};
