import type { ComponentPropsWithRef, ElementType } from 'react';

import clsx from 'clsx';

import styles from './index.module.scss';

type InlineSpanProps = ComponentPropsWithRef<'span'> & {
  as?: ElementType;
};

const InlineSpan = ({
  as: Component = 'span',
  className,
  ...props
}: InlineSpanProps) => (
  <Component className={clsx(styles.inlineSpan, className)} {...props} />
);

export default InlineSpan;
