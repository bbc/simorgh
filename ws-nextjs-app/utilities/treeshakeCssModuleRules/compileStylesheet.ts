import postcss, { AtRule, ChildNode, Container, Rule } from 'postcss';
import selectorParser from 'postcss-selector-parser';
import nodeLogger from '#lib/logger.node';
import logCodes from '#app/lib/logger.const';

const logger = nodeLogger(__filename);

const CSS_MODULE_CLASS = /^[A-Za-z_][\w-]*_[\w-]+__[\w-]+$/;

export const IOS_STANDALONE_ATTRIBUTE = 'data-is-ios-standalone';
export const RENDERED_HTML_ATTRIBUTES = [
  'data-error-main-heading',
  'data-error-main-status',
  IOS_STANDALONE_ATTRIBUTE,
];
const IOS_STANDALONE_FONT_FAMILIES = [
  'ReithSansIOSStandalone',
  'ReithSerifIOSStandalone',
];
const CONDITIONAL_AT_RULES = ['media', 'supports', 'container'];

type CandidateSelector = {
  text: string;
  requiredClasses: string[];
  requiredAttributes: string[];
};

/**
 * A stylesheet reduced to what tree-shaking has to decide per page. Text that
 * is always kept is stored ready to emit, so a page only pays for the rules
 * that depend on its HTML.
 */
export type StylesheetNode =
  | string
  | { requiredAttribute: string; css: string }
  | {
      before: string;
      // Selectors to choose from per page, or the prelude when always kept.
      prelude: CandidateSelector[] | string;
      open: string;
      children: StylesheetNode[];
      close: string;
      removeWhenEmpty: boolean;
    };

export type Stylesheet = { css: string; nodes: StylesheetNode[] };

const toCandidateSelectors = (rule: Rule): CandidateSelector[] | undefined => {
  if (
    !rule.selector.includes('__') &&
    !RENDERED_HTML_ATTRIBUTES.some(name => rule.selector.includes(name))
  ) {
    return undefined;
  }

  const selectors: CandidateSelector[] = [];
  selectorParser()
    .astSync(rule.selector)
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
          RENDERED_HTML_ATTRIBUTES.includes(node.attribute)
            ? [node.attribute]
            : [],
        ),
      });
    });

  return selectors.some(
    ({ requiredClasses, requiredAttributes }) =>
      requiredClasses.length || requiredAttributes.length,
  )
    ? selectors
    : undefined;
};

const isIOSStandaloneFontFace = (node: AtRule) => {
  if (node.name !== 'font-face') return false;

  let family = '';
  node.walkDecls('font-family', ({ value }) => {
    family = value.replace(/^['"]|['"]$/g, '');
  });

  return IOS_STANDALONE_FONT_FAMILIES.includes(family);
};

const isContainer = (node: ChildNode): node is AtRule | Rule =>
  (node.type === 'rule' || node.type === 'atrule') && Boolean(node.nodes);

const compileChildren = (parent: Container): StylesheetNode[] => {
  const compiled: StylesheetNode[] = [];
  const append = (node: StylesheetNode) => {
    const previous = compiled.length - 1;
    if (typeof node === 'string' && typeof compiled[previous] === 'string') {
      compiled[previous] += node;
    } else {
      compiled.push(node);
    }
  };

  parent.nodes?.forEach((node, index) => {
    const before = node.raws.before ?? '';

    if (!isContainer(node)) {
      const isLast = index === (parent.nodes?.length ?? 0) - 1;
      const needsSemicolon =
        node.type !== 'comment' && (!isLast || parent.raws.semicolon);
      append(`${before}${node.toString()}${needsSemicolon ? ';' : ''}`);
      return;
    }

    if (node.type === 'atrule' && isIOSStandaloneFontFace(node)) {
      append({
        requiredAttribute: IOS_STANDALONE_ATTRIBUTE,
        css: before + node.toString(),
      });
      return;
    }

    const selectors =
      node.type === 'rule' ? toCandidateSelectors(node) : undefined;
    const removeWhenEmpty =
      node.type === 'atrule' && CONDITIONAL_AT_RULES.includes(node.name);
    const children = compileChildren(node);
    const isStatic = children.every(child => typeof child === 'string');

    if (!selectors && isStatic && !(removeWhenEmpty && !children.length)) {
      append(before + node.toString());
      return;
    }

    const staticPrelude =
      node.type === 'rule'
        ? node.selector
        : `@${node.name}${node.raws.afterName ?? ' '}${node.params}`;
    append({
      before,
      prelude: selectors ?? staticPrelude,
      open: `${node.raws.between ?? ''}{`,
      children,
      close: `${node.raws.after ?? ''}}`,
      removeWhenEmpty,
    });
  });

  return compiled;
};

/**
 * Parses a stylesheet once so that it can be tree-shaken for many pages.
 * If it cannot be parsed, the error is logged and the whole stylesheet is kept.
 */
const compileStylesheet = (css: string): Stylesheet => {
  try {
    return { css, nodes: compileChildren(postcss.parse(css)) };
  } catch (e) {
    logger.error(logCodes.AMP_LITE_CSS_TREE_SHAKE_ERROR, {
      message: e instanceof Error ? e.message : String(e),
      stack: e instanceof Error ? e.stack : undefined,
    });
    return { css, nodes: [css] };
  }
};

export default compileStylesheet;
