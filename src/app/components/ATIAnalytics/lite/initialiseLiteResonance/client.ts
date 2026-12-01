import type { ResonanceBeaconConfig } from '../../types';
import initialiseLiteResonance from '.';

declare global {
  interface Window {
    bbcLiteResonanceConfig?: {
      resonanceParams: ResonanceBeaconConfig;
      pageType: string;
    };
  }
}

const config = window.bbcLiteResonanceConfig;

if (config) {
  delete window.bbcLiteResonanceConfig;
  initialiseLiteResonance(config.resonanceParams, config.pageType);
}
