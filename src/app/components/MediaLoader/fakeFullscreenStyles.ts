import PLAYER_FULLSCREEN_CLASS from '#lib/mediaPlayerFullscreen.const';

export { PLAYER_FULLSCREEN_CLASS };
export const FAKE_FULLSCREEN_LAYER_CLASS = 'simorgh-fake-fullscreen-layer';
export const FAKE_FULLSCREEN_ACTIVE_CLASS = 'simorgh-player-fullscreen-active';
export const ACTIVE_FULLSCREEN_LOADER_STATE = 'active-fake-fullscreen';

export const fakeFullscreenStyles = `
  html.${PLAYER_FULLSCREEN_CLASS} {
    overflow: hidden;
  }

  body.${PLAYER_FULLSCREEN_CLASS} {
    overflow: auto;
  }

  .${FAKE_FULLSCREEN_LAYER_CLASS} {
    display: none;
    background: #000;
    position: fixed;
    inset: 0;
    pointer-events: none;
    height: 100lvh;
    width: 100vw;
    outline: 1000px solid #000;
    z-index: 2147483646;
  }

  .${FAKE_FULLSCREEN_LAYER_CLASS}.${FAKE_FULLSCREEN_ACTIVE_CLASS} {
    display: block;
  }

  [data-simorgh-media-loader="${ACTIVE_FULLSCREEN_LOADER_STATE}"] {
    position: fixed !important;
    inset: 0 !important;
    width: 100vw !important;
    max-width: none !important;
    height: 100lvh !important;
    margin: 0 !important;
    aspect-ratio: auto !important;
    background: #000 !important;
    z-index: 2147483647 !important;
  }

  [data-simorgh-media-loader="${ACTIVE_FULLSCREEN_LOADER_STATE}"] .media-player {
    height: 100% !important;
  }
`;
