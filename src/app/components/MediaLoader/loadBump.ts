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
}: {
  nonce?: string | null;
  onLoad: (bump: BumpType) => void;
}) => {
  let isActive = true;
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
      logger.error(MEDIA_PLAYER_STATUS, error);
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
  const onError = () => {
    if (script.dataset.simorghRequirejs) script.remove();
    logger.error(MEDIA_PLAYER_STATUS, new Error('Failed to load RequireJS'));
  };

  script.addEventListener('load', initialise);
  script.addEventListener('error', onError);

  if (!existingScript) {
    script.src = REQUIRE_JS_SRC;
    script.dataset.simorghRequirejs = 'true';
    if (nonce) script.setAttribute('nonce', nonce);
    document.head.appendChild(script);
  }

  return () => {
    isActive = false;
    script.removeEventListener('load', initialise);
    script.removeEventListener('error', onError);
  };
};

export default loadBump;
