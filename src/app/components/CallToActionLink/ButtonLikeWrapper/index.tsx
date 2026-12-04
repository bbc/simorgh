import { PropsWithChildren, useContext } from 'react';

import clsx from 'clsx';

import CallToActionLinkContext from '../CallToActionLinkContext';
import styles from './index.module.scss';

type ButtonLikeWrapperProps = {
  className?: string;
};

const ButtonLikeWrapper = ({
  children,
  className,
  ...rest
}: PropsWithChildren<ButtonLikeWrapperProps>) => {
  const { isGlowing } = useContext(CallToActionLinkContext);

  return (
    <div
      className={clsx(styles.flexWrapper, isGlowing && styles.glow, className)}
      {...rest}
    >
      {children}
    </div>
  );
};

export default ButtonLikeWrapper;
