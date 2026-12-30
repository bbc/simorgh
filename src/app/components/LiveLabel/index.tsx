import { PropsWithChildren } from 'react';
import clsx from 'clsx';
import { LiveLabelProps } from './types';
import styles from './index.module.scss';
import Text from '../LiveText';
import Pulse from '../LivePulse';

const LiveLabel = ({
  lang = 'en-GB',
  id,
  children,
  offScreenText,
  className,
  pulseVariant = 'standard',
}: PropsWithChildren<LiveLabelProps>) => {
  const pulseVariantClassName =
    pulseVariant === 'firstPromo' ? styles.firstPromo : styles.liveLabelPulse;

  return (
    <>
      <Pulse
        className={clsx(className, pulseVariantClassName)}
        width="16"
        height="16"
      />
      <Text lang={lang} id={id} offScreenText={offScreenText}>
        {children}
      </Text>
    </>
  );
};

export default LiveLabel;
