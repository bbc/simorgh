import type { CSSProperties } from 'react';
import styles from '../../index.module.scss';
import type { BadgeSize } from '../../types';

const getTestId = (id?: string): string => {
  const urnId =
    String(id)?.match(/urn:bbc:sportsdata:football:team:(.+)/) || [];

  return urnId[1] || id || 'unknown';
};

interface SportBadgeProps {
  size: BadgeSize;
  urn: string;
  src: string | null;
  alt?: string;
  isConciseView?: boolean;
}

const SportBadge = ({
  urn,
  size = 20,
  src,
  alt = '',
  isConciseView = true,
}: SportBadgeProps) => {
  const testId = getTestId(urn);

  if (!src) return null;

  const badgeSize: CSSProperties & {
    '--badge-size-small': string;
    '--badge-size-medium': string;
    '--badge-size-large': string;
  } = {
    '--badge-size-small': `${(typeof size === 'number' ? size : size.small || 20) / 16}rem`,
    '--badge-size-medium': `${(typeof size === 'number' ? size : size.medium || 20) / 16}rem`,
    '--badge-size-large': `${(typeof size === 'number' ? 27 : size.large || 27) / 16}rem`,
  };

  return (
    <div
      className={styles.badgeContainer}
      style={badgeSize}
      data-concise={isConciseView}
      data-testid={`badge-container-${testId}`}
    >
      <img
        className={styles.badgeImage}
        alt={alt}
        data-testid={`badge-img-${testId}`}
        src={src}
        aria-hidden={!alt}
      />
    </div>
  );
};

export default SportBadge;
