import type { ReactNode } from 'react';

import InlineLink from '#app/components/InlineLink';
import Paragraph from '#app/components/Paragraph';
import idSanitiser from '#lib/utilities/idSanitiser';
import styles from './index.module.scss';

export interface ErrorMainProps {
  statusCode: string | null;
  title: string;
  message: string;
  solutions: string[];
  callToActionFirst?: ReactNode;
  callToActionLinkText: string;
  callToActionLinkUrl: string;
  callToActionLast?: ReactNode;
}

const ErrorMain = ({
  statusCode,
  title,
  message,
  solutions,
  callToActionFirst = null,
  callToActionLinkText,
  callToActionLinkUrl,
  callToActionLast = null,
}: ErrorMainProps) => (
  <main className={styles.main} role="main">
    <div className={styles.content}>
      <span
        className={styles.statusCode}
        data-e2e="status-code"
        data-error-main-status=""
      >
        {statusCode}
      </span>
      <h1
        className={styles.heading}
        data-error-main-heading=""
        id="content"
        tabIndex={-1}
      >
        {title}
      </h1>
      <Paragraph legacy className={styles.paragraph}>
        {message}
      </Paragraph>
      <ul>
        {solutions.map(solution => (
          <Paragraph
            legacy
            className={styles.paragraph}
            as="li"
            key={idSanitiser(solution)}
          >
            {solution}
          </Paragraph>
        ))}
      </ul>
      <Paragraph legacy className={styles.paragraph}>
        {callToActionFirst}
        <InlineLink to={callToActionLinkUrl} text={callToActionLinkText} />
        {callToActionLast}
      </Paragraph>
    </div>
  </main>
);

export default ErrorMain;
