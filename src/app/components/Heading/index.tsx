import {
  type ElementType,
  forwardRef,
  HTMLAttributes,
  type ReactNode,
} from 'react';

import clsx from 'clsx';

import { FontVariant, GelFontSize } from '../../models/types/theming';
import Text from '../Text';
import styles from './index.module.scss';

interface Props extends HTMLAttributes<HTMLElement> {
  as?: ElementType;
  className?: string;
  children: ReactNode;
  fontVariant?: FontVariant;
  level: 1 | 2 | 3 | 4;
  size?: GelFontSize;
}

type Element = 'h1' | 'h2' | 'h3' | 'h4';

type Sizes = {
  h1: 'canon';
  h2: 'trafalgar';
  h3: 'doublePica';
  h4: 'greatPrimer';
};

const sizes: Sizes = {
  h1: 'canon',
  h2: 'trafalgar',
  h3: 'doublePica',
  h4: 'greatPrimer',
};

const Heading = forwardRef<HTMLElement, Props>(
  (
    {
      children,
      as,
      className,
      fontVariant = 'sansBold',
      level,
      size,
      ...htmlAttributes
    }: Props,
    ref,
  ) => {
    const headingElement: Element = `h${level}`;
    return (
      <Text
        as={as || headingElement}
        fontVariant={fontVariant}
        className={clsx(styles.heading, className)}
        size={size || sizes[headingElement]}
        {...(ref && { ref })}
        {...htmlAttributes}
      >
        {children}
      </Text>
    );
  },
);

export default Heading;
