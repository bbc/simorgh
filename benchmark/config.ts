import type { Platform } from './types.ts';

export const PAGES: { name: string; path: string; platforms: Platform[] }[] = [
  {
    name: '**Article** (Pidgin)',
    path: '/pidgin/articles/ce9wk6glg4lo',
    platforms: ['canonical', 'amp', 'lite', 'app'],
  },
  {
    name: '**Long article** (Hindi)',
    path: '/hindi/articles/c9w59wnx27ro',
    platforms: ['canonical', 'amp', 'lite', 'app'],
  },
  {
    name: '**Home** (Hindi)',
    path: '/hindi',
    platforms: ['canonical', 'lite'],
  },
  {
    name: '**Home** (Arabic)',
    path: '/arabic',
    platforms: ['canonical'],
  },
  {
    name: '**Live** (Pidgin)',
    path: '/pidgin/live/c7p765ynk9qt',
    platforms: ['canonical', 'lite', 'app'],
  },
  {
    name: '**Topic** (Pidgin)',
    path: '/pidgin/topics/c95y35941vrt',
    platforms: ['canonical', 'lite'],
  },
  {
    name: '**Most Read** (Pidgin)',
    path: '/pidgin/popular/read',
    platforms: ['canonical'],
  },
  {
    name: '**Audio** (Korean)',
    path: '/korean/bbc_korean_radio/w3ct1vk5',
    platforms: ['canonical'],
  },
];

export const getUrl = (path: string, platform: Platform) =>
  platform === 'canonical' ? path : `${path}.${platform}`;

export const PORTS = { base: 7181, head: 7182 };

// Two processes running identical code can settle at slightly different speeds,
// so the servers are restarted for each session to average that out.
export const SESSIONS = 4;
export const WARM_UP_REQUESTS = 15;
export const ROUNDS_PER_SESSION = 6;
export const REQUESTS_PER_ROUND = 5;

export const MIN_TIMING_CHANGE = 0.05;
export const MIN_SIZE_CHANGE_BYTES = 1024;
// These cover the whole app, so small changes are expected in most PRs
export const MIN_TOTAL_JS_CHANGE_BYTES = 5 * 1024;
export const MIN_PACKAGE_CHANGE_BYTES = 100 * 1024;
