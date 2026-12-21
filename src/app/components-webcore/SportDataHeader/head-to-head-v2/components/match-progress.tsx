import getFallbackFootballPeriodLabel from '../helpers/getFallbackFootballPeriodLabel';
import { isInProgressStatus } from '../helpers/event-status-groups';
import { shouldShowScores } from './centre';
import Period from './period';
import VisuallyHiddenText from '../../../../components/VisuallyHiddenText';
import styles from '../index.module.scss';
import type { HeadToHeadV2Data } from '../types';

interface MatchProgressProps {
  data: HeadToHeadV2Data;
  isConciseView: boolean;
  descriptionOnly?: boolean;
}

const MatchProgress = ({
  data,
  isConciseView,
  descriptionOnly = false,
}: MatchProgressProps) => {
  const { home, away, periodLabel, status, multiLeg } = data;

  const shouldDisplayAggScore =
    multiLeg &&
    multiLeg.leg > 1 &&
    home.runningScores?.aggregate &&
    away.runningScores?.aggregate;

  const fallbackPeriod =
    periodLabel &&
    getFallbackFootballPeriodLabel({
      labels: periodLabel,
      status,
      homeRunningScores: home.runningScores,
      awayRunningScores: away.runningScores,
      homeName: home.fullName,
      awayName: away.fullName,
    });

  const shouldDisplayPeriod =
    periodLabel && fallbackPeriod && shouldShowScores(status);

  if (!shouldDisplayAggScore && !shouldDisplayPeriod) {
    return null;
  }

  if (descriptionOnly) {
    return (
      <>
        {shouldDisplayAggScore && (
          <VisuallyHiddenText>
            {`Aggregate score ${home.fullName} ${home.runningScores?.aggregate} , ${away.fullName} ${away.runningScores?.aggregate}`}
          </VisuallyHiddenText>
        )}
        {shouldDisplayPeriod && (
          <VisuallyHiddenText>
            {`${fallbackPeriod.accessible}${
              isInProgressStatus(status) && periodLabel.value !== 'PENS'
                ? ' , in progress'
                : ''
            }`}
          </VisuallyHiddenText>
        )}
      </>
    );
  }

  return (
    <div className={styles.matchProgressWrapper} data-concise={isConciseView}>
      {shouldDisplayAggScore && (
        <div
          className={styles.aggregateScore}
          data-testid="agg-score"
          aria-hidden="true"
        >
          {`(Agg ${home.runningScores?.aggregate}-${away.runningScores?.aggregate})`}
        </div>
      )}
      {shouldDisplayPeriod && (
        <Period
          status={status}
          labels={periodLabel}
          homeRunningScores={home.runningScores}
          awayRunningScores={away.runningScores}
        />
      )}
    </div>
  );
};

export default MatchProgress;
