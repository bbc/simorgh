import { use } from 'react';
import { ServiceContext } from '#app/contexts/ServiceContext';
import { isLiveStatus } from '../helpers/event-status-groups';
import getFallbackFootballPeriodLabel from '../helpers/getFallbackFootballPeriodLabel';
import styles from '../index.module.scss';
import type { EventStatusType, RunningScores } from '../types';

interface PeriodLabels {
  value: string;
  accessible: string;
  translation?: string;
}

interface PeriodProps {
  labels: PeriodLabels;
  status: EventStatusType;
  homeRunningScores?: RunningScores;
  awayRunningScores?: RunningScores;
}

const Period = ({
  labels,
  status,
  homeRunningScores,
  awayRunningScores,
}: PeriodProps) => {
  const { translations } = use(ServiceContext);

  const period = getFallbackFootballPeriodLabel({
    labels,
    status,
    homeRunningScores,
    awayRunningScores,
    translations: translations?.sport,
  });

  const periodValue = period?.translation || period?.value;
  return (
    <div
      className={styles.period}
      data-live={isLiveStatus(status)}
      aria-hidden="true"
    >
      <div>{periodValue}</div>
    </div>
  );
};

export default Period;
