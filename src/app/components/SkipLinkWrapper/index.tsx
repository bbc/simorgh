import type { PropsWithChildren } from 'react';

import detokenise from '#app/lib/utilities/detokenise';
import styles from './index.module.scss';

export interface SkipLinkWrapperProps {
  endTextId: string;
  text: string;
  endTextVisuallyHidden: string;
  terms?: Record<string, string>;
}

const SkipLinkWrapper = ({
  endTextId,
  children,
  text,
  endTextVisuallyHidden,
  terms = {},
}: PropsWithChildren<SkipLinkWrapperProps>) => (
  <div className={styles.wrapper}>
    <a className={styles.skipLink} href={`#${endTextId}`}>
      {detokenise(text, terms)}
    </a>
    {children}
    <p className={styles.endText} tabIndex={-1} id={endTextId}>
      {detokenise(endTextVisuallyHidden, terms)}
    </p>
  </div>
);

export default SkipLinkWrapper;
