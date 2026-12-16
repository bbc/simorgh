import type { AppEnv } from '../../utilities/env';

export type LiveRadioPageTestSuite = {
  path: string;
  service: string;
  runForEnv: AppEnv[];
};

export type AtiLiveRadioPageTestSuite = {
  path: string;
  service: string;
  runForEnv: AppEnv[];
  pageIdentifier: string;
  siteId: number;
  applicationType: string;
  contentType: string;
  tests: LiveRadioAtiTest[];
};

export type LiveRadioAtiTest =
  | 'assertPageView'
  | 'assertResonancePageView'
  | 'assertRadioScheduleComponentView'
  | 'assertRadioScheduleComponentClick';

const canonicalTestSuites: LiveRadioPageTestSuite[] = [
  {
    path: '/afrique/bbc_afrique_radio/liveradio',
    service: 'afrique',
    runForEnv: ['local', 'test', 'live'],
  },
  {
    path: '/hausa/bbc_hausa_radio/liveradio',
    service: 'hausa',
    runForEnv: ['local', 'test', 'live'],
  },
];

const atiTestSuites: AtiLiveRadioPageTestSuite[] = [
  {
    path: '/hausa/bbc_hausa_radio/liveradio',
    runForEnv: ['local', 'live'],
    service: 'hausa',
    pageIdentifier: 'hausa.bbc_hausa_radio.liveradio.page',
    siteId: 51,
    applicationType: 'responsive',
    contentType: 'player-live',
    tests: [
      'assertPageView',
      'assertRadioScheduleComponentView',
      'assertRadioScheduleComponentClick',
    ],
  },
  {
    path: '/korean/bbc_korean_radio/liveradio',
    runForEnv: ['local', 'live'],
    service: 'korean',
    pageIdentifier: 'korean.bbc_korean_radio.liveradio.page',
    siteId: 57,
    applicationType: 'responsive',
    contentType: 'player-live',
    tests: ['assertResonancePageView'],
  },
];

export const liveRadioPageSuites = {
  canonical: canonicalTestSuites,
  ati: atiTestSuites,
};
