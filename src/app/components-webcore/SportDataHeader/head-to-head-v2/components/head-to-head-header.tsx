import { useEffect, useState } from 'react';
import { Services } from '#app/models/types/global';
import { isLiveStatus } from '../helpers/event-status-groups';
import { getLocalisedDate } from '../helpers/localise-datetime';
import styles from '../index.module.scss';
import type { EventStatusType } from '../types';

interface TimeData {
  displayTimeUK: string;
  accessibleTime: string;
}
interface HeadToHeadHeaderProps {
  date: string;
  time: TimeData;
  tournament?: string;
  stage?: string;
  status: EventStatusType;
  period?: string;
  service: Services;
}

const HeadToHeadHeader = ({
  date,
  time,
  tournament,
  stage,
  status,
  service,
}: HeadToHeadHeaderProps) => {
  const [localisedDate, setLocalisedDate] = useState(date);

  useEffect(() => {
    const clientDate = getLocalisedDate(date, time.displayTimeUK, service);
    setLocalisedDate(clientDate);
  }, [date, time.displayTimeUK, service]);

  return (
    <div className={styles.headerWrapper} data-live={isLiveStatus(status)}>
      {!isLiveStatus(status) && (
        <div className={styles.dateWrapper}>
          <div className={styles.dateHeader}>
            <time className={styles.date}>{localisedDate}</time>
          </div>
          <div className={styles.interpunct} aria-hidden>
            ‧
          </div>
        </div>
      )}
      <div className={styles.tournamentHeader}>
        {tournament && (
          <div className={styles.competitionFormatter}>{tournament}</div>
        )}
        {stage && <div className={styles.competitionFormatter}> - {stage}</div>}
      </div>
    </div>
  );
};

export default HeadToHeadHeader;
