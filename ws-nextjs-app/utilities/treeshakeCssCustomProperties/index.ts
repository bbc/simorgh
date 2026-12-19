const CUSTOM_PROPERTY_USAGE = /var\(\s*(--[\w-]+)/g;
// Themes are scoped with data-theme. The :not(.unscoped) part only satisfies CSS Modules
// (see themeRoot.scss), so it is dropped from the output.
const ROOT_BLOCK =
  /(:root(?:\[data-theme=[^\]]*\])?)(?::not\(\.[\w-]*unscoped[\w-]*\))?\s*\{([^{}]*)\}/g;
const CUSTOM_PROPERTY_DECLARATION = /(--[\w-]+)\s*:\s*[^;}]+;?/g;

const matchNames = (input: string, pattern: RegExp): string[] =>
  [...input.matchAll(new RegExp(pattern.source, pattern.flags))].map(
    match => match[1],
  );

const collectUsedProperties = (
  css: string,
  usageSource: string,
): Set<string> => {
  const used = new Set<string>([
    ...matchNames(
      css.replace(ROOT_BLOCK, (_match, _selector: string, body: string) =>
        body.replace(CUSTOM_PROPERTY_DECLARATION, ''),
      ),
      CUSTOM_PROPERTY_USAGE,
    ),
    ...matchNames(usageSource, CUSTOM_PROPERTY_USAGE),
  ]);

  const declarationDependencies = new Map<string, string[]>();
  [...css.matchAll(ROOT_BLOCK)].forEach(([, , body]) => {
    [...body.matchAll(CUSTOM_PROPERTY_DECLARATION)].forEach(([declaration]) => {
      const [name] = matchNames(declaration, CUSTOM_PROPERTY_DECLARATION);
      declarationDependencies.set(name, [
        ...(declarationDependencies.get(name) ?? []),
        ...matchNames(declaration, CUSTOM_PROPERTY_USAGE),
      ]);
    });
  });

  const pending = [...used];
  while (pending.length) {
    const current = pending.pop() as string;
    (declarationDependencies.get(current) ?? []).forEach(dependency => {
      if (!used.has(dependency)) {
        used.add(dependency);
        pending.push(dependency);
      }
    });
  }

  return used;
};

// usageSource carries the rendered HTML so custom properties referenced only from
// inline style attributes, such as runtime typography, are not treated as unused.
const treeshakeCssCustomProperties = (
  css: string,
  usageSource = '',
): string => {
  const usedProperties = collectUsedProperties(css, usageSource);

  return css.replace(ROOT_BLOCK, (_match, selector, body) => {
    const remainingBody = body.replace(
      CUSTOM_PROPERTY_DECLARATION,
      (declaration: string, name: string) =>
        usedProperties.has(name) ? declaration : '',
    );

    return remainingBody.trim() === ''
      ? ''
      : `${selector}{${remainingBody.trim()}}`;
  });
};

export default treeshakeCssCustomProperties;
