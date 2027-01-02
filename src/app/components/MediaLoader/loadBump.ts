import nodeLogger from '#lib/logger.node';
import { MEDIA_PLAYER_STATUS } from '#app/lib/logger.const';
import { BumpType } from './types';

export const REQUIRE_JS_SRC =
  'https://static.bbci.co.uk/frameworks/requirejs/0.13.0/sharedmodules/require.js';
export const BUMP_SRC = 'https://emp.bbci.co.uk/emp/bump-4/bump-4';

const logger = nodeLogger(__filename);

const loadBump = ({
  nonce,
  onLoad,
  onError,
}: {
  nonce?: string | null;
  onLoad: (bump: BumpType) => void;
  onError?: () => void;
}) => {
  let isActive = true;
  const handleError = (error: unknown) => {
    logger.error(MEDIA_PLAYER_STATUS, error);
    if (isActive) onError?.();
  };
  const initialise = () => {
    try {
      if (!window.requirejs.config) {
        throw new Error('RequireJS configuration is unavailable');
      }
      window.requirejs.config({
        paths: { 'bump-4': BUMP_SRC },
        waitSeconds: 30,
      });
      window.requirejs(['bump-4'], bump => {
        if (isActive) onLoad(bump);
      });
    } catch (error) {
      handleError(error);
    }
  };

  if (typeof window.requirejs === 'function') {
    initialise();
    return () => {
      isActive = false;
    };
  }

  const existingScript = document.querySelector<HTMLScriptElement>(
    `script[src="${REQUIRE_JS_SRC}"]`,
  );
  const script = existingScript || document.createElement('script');
  const handleScriptError = () => {
    handleError(new Error('Failed to load RequireJS'));
  };

  script.addEventListener('load', initialise);
  script.addEventListener('error', handleScriptError);

  if (!existingScript) {
    const removeFailedScript = () => {
      script.remove();
    };
    const removeScriptListeners = () => {
      script.removeEventListener('error', removeFailedScript);
    };
    // The download outlives its subscribers, including failed-script cleanup.
    script.addEventListener('error', removeFailedScript, { once: true });
    script.addEventListener('load', removeScriptListeners, { once: true });
    script.src = REQUIRE_JS_SRC;
    script.dataset.simorghRequirejs = 'true';
    if (nonce) script.setAttribute('nonce', nonce);
    document.head.appendChild(script);
  }

  return () => {
    isActive = false;
    script.removeEventListener('load', initialise);
    script.removeEventListener('error', handleScriptError);
  };
};

export default loadBump;
