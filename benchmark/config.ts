import type { Platform, Version } from './types.ts';

export const VERSIONS: Version[] = ['base', 'head'];

type Page = {
  name: string;
  path: string;
  platforms: Platform[];
  isTestedInBrowser?: boolean;
};

export const PAGES: Page[] = [
  {
    name: '**Article** (Pidgin)',
    path: '/pidgin/articles/ce9wk6glg4lo',
    platforms: ['canonical', 'lite', 'amp', 'app'],
    isTestedInBrowser: true,
  },
  {
    name: '**Long article** (Hindi)',
    path: '/hindi/articles/c9w59wnx27ro',
    platforms: ['canonical', 'lite', 'amp', 'app'],
    isTestedInBrowser: true,
  },
  {
    name: '**Home** (Hindi)',
    path: '/hindi',
    platforms: ['canonical', 'lite'],
    isTestedInBrowser: true,
  },
  {
    name: '**Home** (Arabic)',
    path: '/arabic',
    platforms: ['canonical', 'lite'],
  },
  {
    name: '**Live** (Pidgin)',
    path: '/pidgin/live/c7p765ynk9qt',
    platforms: ['canonical', 'lite', 'app'],
    isTestedInBrowser: true,
  },
  {
    name: '**Topic** (Pidgin)',
    path: '/pidgin/topics/c95y35941vrt',
    platforms: ['canonical', 'lite'],
    isTestedInBrowser: true,
  },
  {
    name: '**Most Read** (Pidgin)',
    path: '/pidgin/popular/read',
    platforms: ['canonical', 'lite'],
  },
  {
    name: '**Audio** (Korean)',
    path: '/korean/bbc_korean_radio/w3ct1vk5',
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

export const BROWSER_ROUNDS = 6;
export const CPU_SLOWDOWN = 4;

export const MIN_TIMING_CHANGE = 0.05;
export const MIN_SIZE_CHANGE_BYTES = 1024;
// These cover the whole app, so small changes are expected in most PRs
export const MIN_TOTAL_JS_CHANGE_BYTES = 5 * 1024;
export const MIN_PACKAGE_CHANGE_BYTES = 100 * 1024;

export const MIN_MAIN_THREAD_CHANGE = 0.1;
export const MIN_REQUESTS_CHANGE = 1;
export const MIN_IMAGES_CHANGE_BYTES = 5 * 1024;
export const MIN_LAYOUT_SHIFT_CHANGE = 0.01;
