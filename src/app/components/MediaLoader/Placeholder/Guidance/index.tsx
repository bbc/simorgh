import clsx from 'clsx';
import styles from './index.module.scss';

type Props = {
  guidanceMessage?: string | null;
  noJsMessage?: string;
  className?: string;
};

const Guidance = ({
  guidanceMessage,
  noJsMessage = '',
  className = '',
}: Props) => (
  <div
    className={clsx(
      styles.guidanceWrapper,
      guidanceMessage && styles.guidanceWrapperWithMessage,
      className,
    )}
    data-e2e="media-player__guidance"
  >
    {guidanceMessage && (
      <strong
        className={clsx('guidance-message', styles.guidanceMessage)}
        aria-hidden="true"
      >
        {guidanceMessage}
      </strong>
    )}
    <noscript className={clsx(styles.guidanceMessage, styles.noscript)}>
      <strong>{noJsMessage}</strong>
    </noscript>
  </div>
);

export default Guidance;
