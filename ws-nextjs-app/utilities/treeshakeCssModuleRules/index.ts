import {
  RENDERED_HTML_ATTRIBUTES,
  Stylesheet,
  StylesheetNode,
} from './compileStylesheet';

const MODULE_CLASS_SEPARATOR = '__';

// Matches [\w-]
const isClassNameCharacter = (code: number) =>
  (code >= 97 && code <= 122) || // a-z
  (code >= 65 && code <= 90) || // A-Z
  (code >= 48 && code <= 57) || // 0-9
  code === 95 || // _
  code === 45; // -

// Collects every token containing "__", the only ones that can be CSS Module
// classes. Searching for the separator and expanding outwards skips the rest of
// the document, which a regex would test character by character.
// This includes all HTML tokens, not just class attributes, to retain classes
// used in AMP bindings. Extra matches only retain CSS; they cannot remove styles.
const getModuleClassTokens = (html: string): Set<string> => {
  const tokens = new Set<string>();
  let separator = html.indexOf(MODULE_CLASS_SEPARATOR);

  while (separator !== -1) {
    let start = separator;
    let end = separator + MODULE_CLASS_SEPARATOR.length;
    while (start > 0 && isClassNameCharacter(html.charCodeAt(start - 1))) {
      start -= 1;
    }
    while (end < html.length && isClassNameCharacter(html.charCodeAt(end))) {
      end += 1;
    }
    tokens.add(html.slice(start, end));
    separator = html.indexOf(MODULE_CLASS_SEPARATOR, end);
  }

  return tokens;
};

/**
 * Returns the CSS from the stylesheets that the rendered HTML can use.
 */
const treeshakeCssModuleRules = (
  stylesheets: Stylesheet[],
  renderedHtml: string,
): string => {
  if (!stylesheets.length) return '';

  const renderedClasses = getModuleClassTokens(renderedHtml);
  const renderedAttributes = new Set(
    RENDERED_HTML_ATTRIBUTES.filter(name => renderedHtml.includes(name)),
  );

  const emit = (nodes: StylesheetNode[]): string => {
    let css = '';

    nodes.forEach(node => {
      if (typeof node === 'string') {
        css += node;
        return;
      }

      if ('requiredAttribute' in node) {
        if (renderedAttributes.has(node.requiredAttribute)) css += node.css;
        return;
      }

      const prelude =
        typeof node.prelude === 'string'
          ? node.prelude
          : node.prelude
              .filter(
                ({ requiredClasses, requiredAttributes }) =>
                  requiredClasses.every(name => renderedClasses.has(name)) &&
                  requiredAttributes.every(name =>
                    renderedAttributes.has(name),
                  ),
              )
              .map(({ text }) => text)
              .join(',');
      if (!prelude) return;

      const children = emit(node.children);
      if (!children && node.removeWhenEmpty) return;

      css += node.before + prelude + node.open + children + node.close;
    });

    return css;
  };

  return stylesheets.map(({ nodes }) => emit(nodes)).join('');
};

export default treeshakeCssModuleRules;
