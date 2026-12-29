import VisuallyHiddenText from '../../../../components/VisuallyHiddenText';
import styles from '../index.module.scss';

interface TeamNameProps {
  fullName: string;
  shortName: string;
  isConciseView: boolean;
  shouldHideBadges: boolean;
}

const TeamName = ({
  fullName,
  shortName,
  isConciseView,
  shouldHideBadges,
}: TeamNameProps) => (
  <div
    className={styles.teamNameWrapper}
    data-concise={isConciseView}
    data-hide-badges={shouldHideBadges}
  >
    <span className={styles.mobileValue} aria-hidden="true">
      {shortName}
    </span>
    <span className={styles.desktopValue} aria-hidden="true">
      {fullName}
    </span>
    <VisuallyHiddenText>
      {fullName === 'TBC' ? 'Team to be confirmed' : fullName}
    </VisuallyHiddenText>
  </div>
);

export default TeamName;
