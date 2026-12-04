import {
  ElementType,
  ComponentPropsWithoutRef,
  forwardRef,
  ForwardedRef,
} from 'react';
import clsx from 'clsx';

import { GelFontSize, FontVariant } from '../../models/types/theming';
import { getTypographyCustomProperties } from '../ThemeProviderSCSSModules/typography';
import styles from './index.module.scss';

interface Props<T extends React.ElementType> {
  as?: T;
  className?: string;
  size?: GelFontSize;
  fontVariant?: FontVariant;
}

// This is a strongly typed polymorphic component inspired by https://itnext.io/react-polymorphic-components-with-typescript-f7ce72ea7af2
const Text = forwardRef(function Text<T extends ElementType = 'span'>(
  {
    as,
    children,
    className,
    size = 'pica',
    fontVariant = 'sansRegular',
    style,
    ...htmlAttributes
  }: Props<T> & Omit<ComponentPropsWithoutRef<T>, keyof Props<T>>,
  ref: ForwardedRef<HTMLElement>,
) {
  const Component: React.ElementType = as || 'span';
  return (
    <Component
      {...(ref && { ref })}
      className={clsx(styles.text, className)}
      style={{
        ...getTypographyCustomProperties({
          size,
          fontVariant: fontVariant === 'sansRegular' ? undefined : fontVariant,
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
