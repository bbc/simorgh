import VisuallyHiddenText from '../../../../components/VisuallyHiddenText';
import Team from './team';
import Centre from './centre';
import MatchProgress from './match-progress';
import PenaltyScores from './penalty-scores';
import styles from '../index.module.scss';
import type { HeadToHeadV2Data } from '../types';

interface ItemWrapperProps {
  data: HeadToHeadV2Data;
  isConciseView: boolean;
  shouldHideBadges: boolean;
  maxScoreLength?: number;
}

const ItemWrapper = ({
  data,
  isConciseView,
  shouldHideBadges,
  maxScoreLength,
}: ItemWrapperProps) => {
  const shouldDisplayPenScores =
    data.home.runningScores?.penaltyShootout &&
    data.away.runningScores?.penaltyShootout;

  return (
    <>
      <div
        className={styles.banner}
        data-concise={isConciseView}
        data-mobile-center={!isConciseView && !shouldHideBadges}
        data-event-id={data.id}
      >
        <div className={styles.teamHome} data-participant-id={data.home.id}>
          <Team
            urn={data.home.urn}
            alignment="home"
            name={data.home.fullName}
            shortName={data.home.shortName}
            isConciseView={isConciseView}
            imageUrl={data.home.imageSrc}
            hideBadges={shouldHideBadges}
          />
        </div>
        <div className={styles.scoreProgressColumn}>
          <div className={styles.scores}>
            <Centre data={data} maxScoreLength={maxScoreLength} />
            {data.status === 'PreEvent' && (
              <VisuallyHiddenText>plays</VisuallyHiddenText>
            )}
          </div>
          <div className={styles.mobileMatchProgress} aria-hidden="true">
            <MatchProgress data={data} isConciseView={isConciseView} />
          </div>
        </div>
        <div className={styles.teamAway} data-participant-id={data.away.id}>
          <Team
            urn={data.away.urn}
            alignment="away"
            name={data.away.fullName}
            shortName={data.away.shortName}
            isConciseView={isConciseView}
            imageUrl={data.away.imageSrc}
            hideBadges={shouldHideBadges}
          />
        </div>
        <div
          className={styles.matchProgressContainer}
          aria-hidden="true"
          data-testid="match-progress-full"
        >
          <MatchProgress data={data} isConciseView={isConciseView} />
        </div>
        <MatchProgress
          data={data}
          isConciseView={isConciseView}
          descriptionOnly
        />
      </div>
      {shouldDisplayPenScores && <PenaltyScores data={data} />}
    </>
  );
};

interface HeadToHeadBannerProps {
  data: HeadToHeadV2Data;
  isConciseView: boolean;
  eventSummary: string;
  shouldHideBadges: boolean;
  maxScoreLength?: number;
}

export const HeadToHeadBanner = ({
  data,
  isConciseView,
  eventSummary,
  shouldHideBadges,
  maxScoreLength,
}: HeadToHeadBannerProps) => (
  <>
    <VisuallyHiddenText>{eventSummary}</VisuallyHiddenText>
    <ItemWrapper
      data={data}
      isConciseView={isConciseView}
      shouldHideBadges={shouldHideBadges}
      maxScoreLength={maxScoreLength}
    />
  </>
);

export default HeadToHeadBanner;
