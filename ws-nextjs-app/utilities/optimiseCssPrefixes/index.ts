import postcss from 'postcss';
import autoprefixer from 'autoprefixer';
import nodeLogger from '#lib/logger.node';
import logCodes from '#app/lib/logger.const';
import { browserslist as targetBrowsers } from '../../package.json';

/**
 * Public API for this module: optimiseCssPrefixes (default export)
 *
 * Removes vendor-prefixed CSS that isn't needed for the project's real target
 * browsers (see `browserslist` in package.json), using Autoprefixer's own
 * caniuse-backed compatibility data rather than a hand-rolled pattern match.
 * This correctly keeps properties with no standard equivalent (e.g.
 * `-webkit-overflow-scrolling`) regardless of target, since Autoprefixer only
 * removes prefixes it knows are safe to remove for the given browser list.
 *
 * Results are cached by input because the same Emotion rules are prefixed on
 * every AMP/Lite request. Callers should pass individual rules rather than
 * whole stylesheets so the cache gets hits.
 */

const logger = nodeLogger(__filename);

const autoprefixerPlugin = autoprefixer({
  overrideBrowserslist: targetBrowsers,
  remove: true,
});

const MAX_CACHED_RESULTS = 10000;
const prefixedCssCache = new Map<string, string>();

const optimiseCssPrefixes = (css: string): string => {
  const cached = prefixedCssCache.get(css);
  if (cached !== undefined) return cached;

  try {
    const prefixedCss = postcss([autoprefixerPlugin]).process(css, {
      from: undefined,
    }).css;

    if (prefixedCssCache.size >= MAX_CACHED_RESULTS) prefixedCssCache.clear();
    prefixedCssCache.set(css, prefixedCss);

    return prefixedCss;
  } catch (e) {
    logger.error(logCodes.AMP_LITE_CSS_AUTOPREFIXER_ERROR, {
      message: e instanceof Error ? e.message : String(e),
      stack: e instanceof Error ? e.stack : undefined,
    });
    return css;
  }
};

export default optimiseCssPrefixes;
