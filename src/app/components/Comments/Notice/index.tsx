import clsx from 'clsx';
import { InfoCircle, SuccessIcon, Warning } from '#app/components/icons';
import Spinner from '#app/components/Spinner';
import styles from './index.module.scss';

type NoticeVariant = 'error' | 'warning' | 'info' | 'success' | 'loading';

type NoticeProps = {
  title: string;
  message?: string;
  variant?: NoticeVariant;
  role?: 'alert';
};

const ICONS = {
  error: Warning,
  warning: Warning,
  info: InfoCircle,
  success: SuccessIcon,
  loading: Spinner,
};

const Notice = ({ title, message, variant = 'error', role }: NoticeProps) => {
  const Icon = ICONS[variant];

  return (
    <div className={clsx(styles.notice, styles[variant])} role={role}>
      <Icon className={styles.icon} />
      <div>
        <p className={styles.title}>{title}</p>
        {message && <p className={styles.message}>{message}</p>}
      </div>
    </div>
  );
};

export default Notice;
