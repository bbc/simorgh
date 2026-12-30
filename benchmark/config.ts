import type { Platform } from './types.ts';

export const PAGES: { name: string; path: string; platforms: Platform[] }[] = [
  {
    name: '**Article** (Pidgin)',
    path: '/pidgin/articles/ce9wk6glg4lo',
    platforms: ['canonical', 'amp', 'lite', 'app'],
  },
  {
    name: '**Article** (Hindi)',
    path: '/hindi/articles/c0469479x9xo',
    platforms: ['canonical', 'lite'],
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
