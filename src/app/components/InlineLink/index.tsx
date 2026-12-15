import { FC, HTMLAttributes, PropsWithChildren, use } from 'react';

import clsx from 'clsx';

import { ServiceContext } from '../../contexts/ServiceContext';
import { FontVariant, GelFontSize } from '../../models/types/theming';
import { getTypographyCustomProperties } from '../ThemeProviderSCSSModules/typography';
import styles from './index.module.scss';

interface Props extends HTMLAttributes<HTMLElement> {
  className?: string;
  fontVariant?: FontVariant;
  size?: GelFontSize;
  text?: string;
  to: string;
}

const bbcDomains = [
  'localhost',
  'www.bbc.com',
  'bbc.com',
  'www.bbc.co.uk',
  'bbc.co.uk',
  'www.bbcrussian.com',
  'bbcrussian.com',
];

const getHostname = (url: string) => {
  try {
    return new URL(url, 'https://www.bbc.com').hostname;
  } catch {
    return null;
  }
};

const InlineLink: FC<PropsWithChildren<Props>> = ({
  children,
  className,
  fontVariant,
  size,
  text,
  to,
  style,
  ...htmlAttributes
}: PropsWithChildren<Props>) => {
  const { externalLinkText } = use(ServiceContext);
  const hostname = getHostname(to);

  if (hostname === null) {
    return children ?? text;
  }

  const isExternalLink =
    hostname && !bbcDomains.some(bbcDomain => hostname === bbcDomain);
  const linkProps = {
    ...(isExternalLink &&
      typeof text === 'string' && {
        'aria-label': text.concat(externalLinkText),
      }),
    className: clsx(styles.self, 'focusIndicatorReducedWidth', className),
    style: {
      ...getTypographyCustomProperties({ size, fontVariant }),
      ...style,
    },
    ...htmlAttributes,
  };

  return (
    <a {...linkProps} href={to}>
      {children ?? text}
    </a>
  );
};

export default InlineLink;
