import initialiseLiteResonance, { LiteResonanceConfig } from '.';

declare global {
  interface Window {
    bbcLiteResonanceConfig?: LiteResonanceConfig;
  }
}

const config = window.bbcLiteResonanceConfig;

if (config) {
  delete window.bbcLiteResonanceConfig;
  initialiseLiteResonance(config);
}
