import SportBadge from './sport-badge/index';
import TeamName from './team-name';
import styles from '../index.module.scss';
import type { Alignment, BadgeSize } from '../types';

interface TeamProps {
  alignment: Alignment;
  name: string;
  shortName: string;
  isConciseView: boolean;
  imageUrl: string | null;
  urn: string;
  hideBadges?: boolean;
}

const Team = ({
  alignment,
  name,
  shortName,
  isConciseView,
  imageUrl,
  urn,
  hideBadges,
}: TeamProps) => {
  const size: BadgeSize = isConciseView
    ? { small: 20, medium: 24, large: 24 }
    : { small: 40, medium: 44, large: 44 };

  const shouldHideBadges = hideBadges || !imageUrl;

  if (alignment === 'home') {
    return (
      <div
        className={styles.team}
        data-alignment="home"
        data-concise={isConciseView}
        data-hide-badges={shouldHideBadges}
      >
        <TeamName
          fullName={name}
          shortName={shortName}
          isConciseView={isConciseView}
          shouldHideBadges={shouldHideBadges}
        />
        {!shouldHideBadges && (
          <SportBadge
            urn={urn}
            src={imageUrl}
            size={size}
            isConciseView={isConciseView}
          />
        )}
      </div>
    );
  }
  return (
    <div
      className={styles.team}
      data-alignment="away"
      data-concise={isConciseView}
      data-hide-badges={shouldHideBadges}
    >
      {!shouldHideBadges && (
        <SportBadge
          urn={urn}
          src={imageUrl}
          size={size}
          isConciseView={isConciseView}
        />
      )}
      <TeamName
        fullName={name}
        shortName={shortName}
        isConciseView={isConciseView}
        shouldHideBadges={shouldHideBadges}
      />
    </div>
  );
};

export default Team;
