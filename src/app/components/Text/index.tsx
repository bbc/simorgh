import {
  ComponentPropsWithoutRef,
  ElementType,
  ForwardedRef,
  forwardRef,
} from 'react';

import clsx from 'clsx';

import { FontVariant, GelFontSize } from '../../models/types/theming';
import { getTypographyCustomProperties } from '../ThemeProviderSCSSModules/typography';
import styles from './index.module.scss';

// Must match the default variant in index.module.scss.
const DEFAULT_FONT_VARIANT: FontVariant = 'sansRegular';

interface Props<T extends React.ElementType> {
  as?: T;
  className?: string;
  size?: GelFontSize | null;
  fontVariant?: FontVariant;
}

// This is a strongly typed polymorphic component inspired by https://itnext.io/react-polymorphic-components-with-typescript-f7ce72ea7af2
const Text = forwardRef(function Text<T extends ElementType = 'span'>(
  {
    as,
    children,
    className,
    size = 'pica',
    fontVariant = DEFAULT_FONT_VARIANT,
    style,
    ...htmlAttributes
  }: Props<T> & Omit<ComponentPropsWithoutRef<T>, keyof Props<T>>,
  ref: ForwardedRef<HTMLElement>,
) {
  const Component: React.ElementType = as || 'span';
  const inlineFontVariant =
    fontVariant === DEFAULT_FONT_VARIANT ? undefined : fontVariant;
  return (
    <Component
      {...(ref && { ref })}
      className={clsx(styles.text, className)}
      style={{
        ...getTypographyCustomProperties({
          size: size ?? undefined,
          fontVariant: inlineFontVariant,
        }),
        ...style,
      }}
      {...htmlAttributes}
    >
      {children}
    </Component>
  );
});

export default Text;
