import clsx from 'clsx';
import { mediaIcons } from '#app/components/icons/shared';
import styles from './index.module.scss';

type Props = {
  mediaType?: string;
  className?: string;
};

const MediaIndicator = ({ mediaType, className }: Props) => {
  if (!mediaType) return null;

  return (
    <div aria-hidden="true" className={clsx(styles.wrapper, className)}>
      <div className={styles.alignment}>
        {mediaIcons[mediaType as keyof typeof mediaIcons]}
      </div>
    </div>
  );
};

export default MediaIndicator;
