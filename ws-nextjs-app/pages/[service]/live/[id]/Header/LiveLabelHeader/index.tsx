import { PropsWithChildren } from 'react';
import clsx from 'clsx';
import { LiveLabelProps } from '#app/components/LiveLabel/types';
import LivePulse from '#app/components/LivePulse';
import LiveText from '#app/components/LiveText';
import styles from './index.module.scss';

interface LiveLabelPromoProps extends LiveLabelProps {
  isHeaderImage: boolean;
  showSportData?: boolean;
}

const LiveLabelHeader = ({
  lang = 'en-GB',
  id,
  children,
  offScreenText,
  className,
  isHeaderImage,
  showSportData,
}: PropsWithChildren<LiveLabelPromoProps>) => {
  return (
    <div
      data-testid="live-label"
      className={showSportData ? styles.liveLabelContainer : undefined}
    >
      <LivePulse
        className={clsx(className, styles.liveLabelPulse)}
        width="24"
        height="24"
      />
      <LiveText
        lang={lang}
        id={id}
        offScreenText={offScreenText}
        className={clsx(
          styles.liveLabelText,
          !showSportData && isHeaderImage && styles.liveLabelTextWithImage,
          !showSportData && !isHeaderImage && styles.liveLabelTextWithoutImage,
        )}
      >
        {children}
      </LiveText>
    </div>
  );
};

export default LiveLabelHeader;
