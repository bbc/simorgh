import postcss, { AtRule, Root } from 'postcss';
import selectorParser from 'postcss-selector-parser';
import nodeLogger from '#lib/logger.node';
import logCodes from '#app/lib/logger.const';

// webpack names classes `Card_link__a1B2c`. Turbopack production builds name them
// `a1B2c3_link`, with an extra leading underscore when the hash starts with a digit.
const CSS_MODULE_CLASS =
  /^(?:[A-Za-z_][\w-]*_[\w-]+__[\w-]+|_?[\w-]{6}_[\w-]+)$/;
// Only tokens containing "_" can match CSS_MODULE_CLASS. The lookbehind anchors
// matches to token starts so long tokens without "_" are scanned in linear time.
const MODULE_CLASS_TOKEN = /(?<![\w-])[\w-]*_[\w-]*/g;
const MAX_CACHED_SELECTORS = 20000;
const MAX_CACHEABLE_STYLESHEET_LENGTH = 64 * 1024;
const MAX_CACHED_STYLESHEETS = 32;
const logger = nodeLogger(__filename);

type CandidateSelector = {
  text: string;
  requiredClasses: string[];
  requiredAttributes: string[];
  theme?: string;
};

const IOS_STANDALONE_ATTRIBUTE = 'data-is-ios-standalone';
const RENDERED_HTML_ATTRIBUTES = new Set([
  'data-error-main-heading',
  'data-error-main-status',
  IOS_STANDALONE_ATTRIBUTE,
]);
const IOS_STANDALONE_FONT_FAMILIES = new Set([
  'ReithSansIOSStandalone',
  'ReithSerifIOSStandalone',
]);

const parsedStylesheetCache = new Map<string, Root>();

// Selectors come from static build chunks, so parse each one once rather than
// on every AMP/Lite request.
const candidateSelectorCache = new Map<string, CandidateSelector[]>();

const parseStylesheet = (css: string): Root => {
  const cachedRoot = parsedStylesheetCache.get(css);
  // Tree-shaking mutates the root, so each request must work on its own clone.
  if (cachedRoot) return cachedRoot.clone();

  const root = postcss.parse(css);
  if (css.length <= MAX_CACHEABLE_STYLESHEET_LENGTH) {
    if (parsedStylesheetCache.size >= MAX_CACHED_STYLESHEETS) {
      parsedStylesheetCache.clear();
    }
    parsedStylesheetCache.set(css, root.clone());
  }

  return root;
};

const toCandidateSelectors = (selectorList: string) => {
  const selectors: CandidateSelector[] = [];

  selectorParser()
    .astSync(selectorList)
    .each(selector => {
      selectors.push({
        text: selector.toString(),
        // Only direct class nodes are required matches. Classes inside :not(),
        // :is(), :has(), etc. do not prove that a selector is unused.
        requiredClasses: selector.nodes.flatMap(node =>
          node.type === 'class' && CSS_MODULE_CLASS.test(node.value)
            ? [node.value]
            : [],
        ),
        requiredAttributes: selector.nodes.flatMap(node =>
          node.type === 'attribute' &&
          RENDERED_HTML_ATTRIBUTES.has(node.attribute)
            ? [node.attribute]
            : [],
        ),
        theme: selector.nodes.flatMap(node =>
          node.type === 'attribute' &&
          node.attribute === 'data-theme' &&
          [':root', 'html'].includes(node.prev()?.toString().trim() ?? '')
            ? [node.value]
            : [],
        )[0],
      });
    });

  return selectors;
};

const getCandidateSelectors = (selectorList: string) => {
  const cached = candidateSelectorCache.get(selectorList);
  if (cached) return cached;

  const selectors = toCandidateSelectors(selectorList);
  if (candidateSelectorCache.size >= MAX_CACHED_SELECTORS) {
    candidateSelectorCache.clear();
  }
  candidateSelectorCache.set(selectorList, selectors);
  return selectors;
};

const removeEmptyConditionalAtRules = (root: Root) => {
  const atRules: AtRule[] = [];
  root.walkAtRules(atRule => {
    atRules.push(atRule);
  });
  atRules.reverse().forEach(atRule => {
    if (
      ['media', 'supports', 'container'].includes(atRule.name) &&
      atRule.nodes?.length === 0
    ) {
      atRule.remove();
    }
  });
};

// Turbopack repeats a module's CSS in every chunk that needs it. The last copy
// already wins the cascade, so earlier identical copies are redundant.
const removeDuplicateNodes = (root: Root) => {
  const seen = new Set<string>();
  [...root.nodes].reverse().forEach(node => {
    const text = node.toString();
    if (seen.has(text)) node.remove();
    seen.add(text);
  });
};

const removeIOSStandaloneFontFaces = (root: Root) => {
  root.walkAtRules('font-face', fontFace => {
    let family: string | undefined;
    fontFace.walkDecls('font-family', declaration => {
      family = declaration.value.replace(/^['"]|['"]$/g, '');
    });

    if (family && IOS_STANDALONE_FONT_FAMILIES.has(family)) {
      fontFace.remove();
    }
  });
};

const treeshakeCssModuleRules = (
  css: string,
  renderedHtml: string,
  activeTheme?: string,
): string => {
  // Include all HTML tokens, not just class attributes, to retain classes used
  // in AMP bindings. Extra matches only retain CSS; they cannot remove styles.
  const renderedTokens = new Set(renderedHtml.match(MODULE_CLASS_TOKEN));

  try {
    const root = parseStylesheet(css);

    root.walkRules(rule => {
      const hasRenderedHtmlAttribute = [...RENDERED_HTML_ATTRIBUTES].some(
        attribute => rule.selector.includes(attribute),
      );
      if (!/_|data-theme/.test(rule.selector) && !hasRenderedHtmlAttribute) {
        return;
      }

      const selectors = getCandidateSelectors(rule.selector);
      const usedSelectors = selectors.filter(
        ({ requiredClasses, requiredAttributes, theme }) =>
          (!activeTheme || !theme || theme === activeTheme) &&
          requiredClasses.every(className => renderedTokens.has(className)) &&
          requiredAttributes.every(attribute =>
            renderedHtml.includes(attribute),
          ),
      );

      if (!usedSelectors.length) {
        rule.remove();
      } else if (usedSelectors.length !== selectors.length) {
        rule.assign({
          selector: usedSelectors.map(({ text }) => text).join(','),
        });
      }
    });

    if (!renderedHtml.includes(IOS_STANDALONE_ATTRIBUTE)) {
      removeIOSStandaloneFontFaces(root);
    }

    removeEmptyConditionalAtRules(root);
    removeDuplicateNodes(root);

    return root.toString();
  } catch (e) {
    logger.error(logCodes.AMP_LITE_CSS_TREE_SHAKE_ERROR, {
      message: e instanceof Error ? e.message : String(e),
      stack: e instanceof Error ? e.stack : undefined,
    });
    return css;
  }
};

export default treeshakeCssModuleRules;
