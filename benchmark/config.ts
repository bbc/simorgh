export const PAGES = [
  '/pidgin/articles/ce9wk6glg4lo',
  '/pidgin/articles/ce9wk6glg4lo.amp',
  '/pidgin/articles/ce9wk6glg4lo.lite',
  '/pidgin/articles/ce9wk6glg4lo.app',
  '/hindi/articles/c0469479x9xo',
  '/hindi/articles/c0469479x9xo.lite',
  '/hindi',
  '/hindi.lite',
  '/arabic',
  '/pidgin/live/c7p765ynk9qt',
  '/pidgin/live/c7p765ynk9qt.lite',
  '/pidgin/live/c7p765ynk9qt.app',
  '/pidgin/topics/c95y35941vrt',
  '/pidgin/topics/c95y35941vrt.lite',
];

export const PORTS = { base: 7181, head: 7182 };

// Two processes running identical code can settle at slightly different speeds,
// so the servers are restarted for each session to average that out.
export const SESSIONS = 4;
export const WARM_UP_REQUESTS = 15;
export const ROUNDS_PER_SESSION = 10;
export const REQUESTS_PER_ROUND = 5;

export const MIN_TIMING_CHANGE = 0.05;
export const MIN_SIZE_CHANGE_BYTES = 1024;
