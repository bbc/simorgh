import { isLiveStatus } from '../helpers/event-status-groups';
import styles from '../index.module.scss';
import type { EventStatusType } from '../types';

const MATCH_STATUS_LETTERS: Record<string, string> = {
  Postponed: 'P',
  Cancelled: 'C',
};

interface ScoreProps {
  status: EventStatusType;
  home?: string;
  homeScoreUnconfirmed?: string;
  away?: string;
  awayScoreUnconfirmed?: string;
}

const Score = ({
  status,
  home,
  homeScoreUnconfirmed,
  away,
  awayScoreUnconfirmed,
}: ScoreProps) => {
  const matchStatusLetter = MATCH_STATUS_LETTERS[status];
  const homeScore = homeScoreUnconfirmed || home;
  const awayScore = awayScoreUnconfirmed || away;

  return (
    <div className={styles.score} data-testid="score" aria-hidden="true">
      <div className={styles.homeScore}>{matchStatusLetter || homeScore}</div>
      <div className={styles.verticalLine} data-live={isLiveStatus(status)} />
      <div className={styles.awayScore}>{matchStatusLetter || awayScore}</div>
    </div>
  );
};

export default Score;
