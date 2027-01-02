const CUSTOM_PROPERTY_USAGE = /var\(\s*(--[\w-]+)/g;
const ROOT_BLOCK = /:root\s*\{([^{}]*)\}/g;
const CUSTOM_PROPERTY_DECLARATION = /(--[\w-]+)\s*:\s*[^;}]+;?/g;

const collectUsedProperties = (
  css: string,
  usageSource: string,
): Set<string> => {
  const used = new Set<string>();
  const markUsed = (source: string) => {
    // eslint-disable-next-line no-restricted-syntax
    for (const [, name] of source.matchAll(CUSTOM_PROPERTY_USAGE)) {
      used.add(name);
    }
  };

  const declarationsByName = new Map<string, string[]>();
  const cssWithoutDeclarations = css.replace(
    ROOT_BLOCK,
    (_match, body: string) =>
      body.replace(CUSTOM_PROPERTY_DECLARATION, (declaration, name: string) => {
        const declarations = declarationsByName.get(name);
        if (declarations) declarations.push(declaration);
        else declarationsByName.set(name, [declaration]);
        return '';
      }),
  );

  markUsed(cssWithoutDeclarations);
  markUsed(usageSource);

  // A Set visits entries added during iteration, so this also follows the
  // dependencies of each dependency. Unused declarations are never searched.
  used.forEach(name => declarationsByName.get(name)?.forEach(markUsed));

  return used;
};

// usageSource carries the rendered HTML so custom properties referenced only from
// inline style attributes, such as runtime typography, are not treated as unused.
const treeshakeCssCustomProperties = (
  css: string,
  usageSource = '',
): string => {
  const usedProperties = collectUsedProperties(css, usageSource);

  return css.replace(ROOT_BLOCK, (_match, body) => {
    const remainingBody = body.replace(
      CUSTOM_PROPERTY_DECLARATION,
      (declaration: string, name: string) =>
        usedProperties.has(name) ? declaration : '',
    );

    return remainingBody.trim() === '' ? '' : `:root{${remainingBody.trim()}}`;
  });
};

export default treeshakeCssCustomProperties;
