import {
  CSSProperties,
  FC,
  ForwardedRef,
  forwardRef,
  HTMLAttributes,
  PropsWithChildren,
} from 'react';

import clsx from 'clsx';

import { SHADOW } from '../ThemeProvider/palette';
import styles from './index.module.scss';

interface ListItemProps {
  className?: string;
}
interface ListProps extends HTMLAttributes<HTMLUListElement> {
  bulletPointShape?: string;
  bulletPointColour?: string;
  className?: string;
}

type BulletPointStyles = CSSProperties & {
  '--bullet-point-colour': string;
};

export const BulletedListItem = ({
  children,
  className,
}: PropsWithChildren<ListItemProps>) => {
  return (
    <li role="listitem" className={clsx(styles.bulletListItem, className)}>
      {children}
    </li>
  );
};

export const BulletedList: FC<ListProps> = forwardRef(
  (
    {
      bulletPointShape = 'round',
      bulletPointColour = SHADOW,
      className,
      children,
    }: PropsWithChildren<ListProps>,
    ref: ForwardedRef<HTMLUListElement>,
  ) => {
    const showBulletPoints = bulletPointShape !== 'hidden';
    const bulletPointStyles: BulletPointStyles | undefined = showBulletPoints
      ? { '--bullet-point-colour': bulletPointColour }
      : undefined;

    return (
      <ul
        className={clsx(
          styles.bulletedList,
          showBulletPoints && styles.showBulletPoints,
          bulletPointShape === 'round' && styles.roundBulletPoints,
          className,
        )}
        role="list"
        style={bulletPointStyles}
        {...(ref && { ref })}
      >
        {children}
      </ul>
    );
  },
);
