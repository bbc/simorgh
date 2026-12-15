import type { ReactNode, Ref } from 'react';
import { FC, HTMLAttributes } from 'react';

import clsx from 'clsx';

import { FontVariant, GelFontSize } from '../../models/types/theming';
import Text from '../Text';
import styles from './index.module.scss';

interface Props extends HTMLAttributes<HTMLElement> {
  className?: string;
  children?: ReactNode;
  fontVariant?: FontVariant;
  size?: GelFontSize;
  as?: 'p' | 'li';
  legacy?: boolean;
  ref?: Ref<HTMLElement>;
}

const Paragraph: FC<Props> = ({
  children,
  className,
  fontVariant,
  size,
  as = 'p',
  legacy = false,
  ...htmlAttributes
}: Props) => (
  <Text
    as={as}
    className={clsx(styles.paragraph, legacy && styles.legacy, className)}
    fontVariant={fontVariant}
    size={size || (legacy ? null : 'bodyCopy')}
    {...htmlAttributes}
  >
    {children}
  </Text>
);

export default Paragraph;
