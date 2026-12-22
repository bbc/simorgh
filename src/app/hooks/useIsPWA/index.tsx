import { useEffect, useState } from 'react';

import useIsIOSStandalone from '#app/hooks/useIsIOSStandalone';

/**
 * A hook to determine if the application is running in a PWA display mode.
 * @returns {boolean} True if the app is running in a PWA display mode, false otherwise.
 */

const useIsPWA = (): boolean => {
  const isIOSStandalone = useIsIOSStandalone();
  const [isDisplayMode, setIsDisplayMode] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const isStandalone = window.matchMedia(
        '(display-mode: standalone)',
      ).matches;
      const isMinimalUi = window.matchMedia(
        '(display-mode: minimal-ui)',
      ).matches;

      const isFullscreen = window.matchMedia(
        '(display-mode: fullscreen)',
      ).matches;
      const isWindowControlsOverlay = window.matchMedia(
        '(display-mode: window-controls-overlay)',
      ).matches;

      setIsDisplayMode(
        isStandalone || isMinimalUi || isFullscreen || isWindowControlsOverlay,
      );
    }
  }, []);

  return isIOSStandalone || isDisplayMode;
};

export default useIsPWA;
