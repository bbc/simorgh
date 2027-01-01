import clsx from 'clsx';
import { ComponentPropsWithRef, ReactNode } from 'react';
import styles from './index.module.scss';

type SharedButtonProps = {
  emphasis?: 'high' | 'low';
  endIcon?: ReactNode;
};

type ButtonProps = SharedButtonProps &
  Omit<ComponentPropsWithRef<'button'>, 'type'>;

type ButtonLinkProps = SharedButtonProps & ComponentPropsWithRef<'a'>;

const Button = ({
  emphasis = 'low',
  endIcon,
  className,
  children,
  ...buttonProps
}: ButtonProps) => (
  <button
    type="button"
    className={clsx(styles.button, styles[emphasis], className)}
    {...buttonProps}
  >
    {children}
    {endIcon}
  </button>
);

export const ButtonLink = ({
  emphasis = 'low',
  endIcon,
  className,
  children,
  ...linkProps
}: ButtonLinkProps) => (
  <a
    className={clsx(styles.button, styles[emphasis], className)}
    {...linkProps}
  >
    {children}
    {endIcon}
  </a>
);

export default Button;
