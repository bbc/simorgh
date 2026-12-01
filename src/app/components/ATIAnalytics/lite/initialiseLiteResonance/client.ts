import initialiseLiteResonance from '.';

const config = window.bbcLiteResonanceConfig;

if (config) {
  delete window.bbcLiteResonanceConfig;
  initialiseLiteResonance(config);
}
