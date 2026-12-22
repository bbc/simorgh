import clsx from 'clsx';

import Ad from '..';
import { SLOT_TYPES } from '../types';
import styles from './index.module.scss';

export default ({
  className,
  nonce,
}: {
  className?: string;
  nonce?: string;
}) => (
  <Ad
    nonce={nonce}
    slotType={SLOT_TYPES.MPU}
    className={clsx(styles.mpu, className)}
  />
);
