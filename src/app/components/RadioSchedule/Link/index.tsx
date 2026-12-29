import type { ComponentPropsWithRef, ElementType } from 'react';
import clsx from 'clsx';
import styles from './index.module.scss';

type Props<T extends ElementType> = ComponentPropsWithRef<T> & {
  as?: T;
};

const Link = <T extends ElementType = 'a'>({
  as,
  className,
  ...props
}: Props<T>) => {
  const Component: ElementType = as || 'a';
  return <Component className={clsx(styles.link, className)} {...props} />;
};

export default Link;
