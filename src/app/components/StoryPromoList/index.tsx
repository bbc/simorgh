import type { ComponentPropsWithRef } from 'react';
import clsx from 'clsx';
import styles from './index.module.scss';

export const StoryPromoListItem = ({
  className,
  ...props
}: ComponentPropsWithRef<'li'>) => (
  <li className={clsx(styles.item, className)} {...props} />
);

const StoryPromoList = ({
  className,
  ...props
}: ComponentPropsWithRef<'ul'>) => (
  <ul className={clsx(styles.list, className)} {...props} />
);

export default StoryPromoList;
