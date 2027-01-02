import type { SerializedStyles, Theme } from '@emotion/react';

// Emotion calls a theme function for every element that uses it, on every
// render. Styles which depend on nothing but the theme only need building once,
// however many promos, images or links they are applied to.
const oncePerTheme = <Result>(build: (theme: Theme) => Result) => {
  const results = new WeakMap<Theme, Result>();

  return (theme: Theme): Result => {
    const existing = results.get(theme);
    if (existing !== undefined) return existing;

    const result = build(theme);
    results.set(theme, result);
    return result;
  };
};

type ThemeStyle = (_theme: Theme) => SerializedStyles;

export const themeStyles = <Styles extends Record<string, ThemeStyle>>(
  styles: Styles,
) =>
  Object.fromEntries(
    Object.entries(styles).map(([name, build]) => [name, oncePerTheme(build)]),
  ) as Record<keyof Styles, ThemeStyle>;

export default oncePerTheme;
