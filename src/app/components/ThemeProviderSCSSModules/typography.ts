import type { CSSProperties } from 'react';

import type { FontVariant, GelFontSize } from '#app/models/types/theming';

export type TypographyCustomPropertyStyles = CSSProperties & {
  [property: `--gel-${string}`]: string;
};

const toKebabCase = (value: string) =>
  value.replace(/[A-Z]/g, character => `-${character.toLowerCase()}`);

export const getTypographyCustomProperties = ({
  size,
  fontVariant,
}: {
  size?: GelFontSize;
  fontVariant?: FontVariant;
}): TypographyCustomPropertyStyles => {
  const styles: TypographyCustomPropertyStyles = {};

  if (size) {
    const scale = toKebabCase(size);
    styles['--gel-font-size'] = `var(--font-size-${scale}, inherit)`;
    styles['--gel-line-height'] = `var(--line-height-${scale}, inherit)`;
  }

  if (fontVariant) {
    const variant = toKebabCase(fontVariant);
    styles['--gel-font-family'] =
      `var(--gel-font-variant-${variant}-font-family, inherit)`;
    styles['--gel-font-style'] =
      `var(--gel-font-variant-${variant}-font-style, inherit)`;
    styles['--gel-font-weight'] =
      `var(--gel-font-variant-${variant}-font-weight, inherit)`;
  }

  return styles;
};
