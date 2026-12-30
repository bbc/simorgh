import ActionGrid from './action-grid';
import VisuallyHiddenText from '../../../../components/VisuallyHiddenText';
import styles from '../index.module.scss';
import type { GroupedActions as GroupedActionsType } from '../types';

interface ActionsDisplayProps {
  teamActions: string[];
  teamAccessibleActions?: string[];
}

const ActionsDisplay = ({
  teamActions,
  teamAccessibleActions,
}: ActionsDisplayProps) => {
  if (teamAccessibleActions?.length) {
    return (
      <>
        <span aria-hidden>{teamActions.join(', ')}</span>
        <VisuallyHiddenText>
          {teamAccessibleActions.join(', ')}
        </VisuallyHiddenText>
      </>
    );
  }

  return <>{teamActions.join(', ')}</>;
};

interface GroupedEventsProps {
  groupedEvents: GroupedActionsType[];
  homeName: string;
  awayName: string;
}

const GroupedEvents = ({
  groupedEvents,
  homeName,
  awayName,
}: GroupedEventsProps) => (
  <div className={styles.groupedEventsWrapper}>
    {groupedEvents.map(
      ({
        groupName,
        homeTeamActions,
        homeTeamAccessibleActions,
        awayTeamActions,
        awayTeamAccessibleActions,
      }) => (
        <div className={styles.actionWrapper} key={groupName.fullName}>
          <ActionGrid>
            <div className={styles.groupLabel}>{groupName.fullName}</div>
            <div className={styles.groupedHomeEvent}>
              {homeTeamActions.length > 0 && (
                <>
                  <VisuallyHiddenText>{`${homeName},`}</VisuallyHiddenText>
                  <ActionsDisplay
                    teamActions={homeTeamActions}
                    teamAccessibleActions={homeTeamAccessibleActions}
                  />
                </>
              )}
            </div>
            <div className={styles.groupedAwayEvent}>
              {awayTeamActions.length > 0 && (
                <>
                  <VisuallyHiddenText>{`${awayName},`}</VisuallyHiddenText>
                  <ActionsDisplay
                    teamActions={awayTeamActions}
                    teamAccessibleActions={awayTeamAccessibleActions}
                  />
                </>
              )}
            </div>
          </ActionGrid>
        </div>
      ),
    )}
  </div>
);

export default GroupedEvents;
