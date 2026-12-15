import { use } from 'react';

import { ServiceContext } from '#app/contexts/ServiceContext';
import VisuallyHiddenText from '../../../../components/VisuallyHiddenText';
import styles from '../index.styles';
import type { PlayerActions } from '../types';
import Card from './card';

const getDisplayGoalType = ({
  penaltiesTranslation,
  ownGoalTranslation,
}: {
  penaltiesTranslation: string;
  ownGoalTranslation: string;
}) => {
  const goalTypeTranslations: Record<string, string> = {
    Penalty: ` ${penaltiesTranslation}`,
    'Own Goal': ` ${ownGoalTranslation}`,
  };

  return (goalType: string) => goalTypeTranslations[goalType] || '';
};

interface ActionsTimeProps {
  player: PlayerActions;
}

const ActionsTime = ({ player }: ActionsTimeProps) => {
  const { translations } = use(ServiceContext);
  const {
    penaltyAbbreviation: penaltiesTranslation = 'pen',
    ownGoal: ownGoalTranslation = 'og',
  } = translations?.sport ?? {};

  const displayGoalType = getDisplayGoalType({
    penaltiesTranslation,
    ownGoalTranslation,
  });

  const times = player.actions.map(
    action =>
      `${action.timeLabel.translated || action.timeLabel.value}${displayGoalType(action.type)}`,
  );
  const timesAccessible = player.actions
    .map(
      action => `${action.typeLabel.accessible} ${action.timeLabel.accessible}`,
    )
    .join(', ');
  return (
    <>
      {times.map((time, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: The display strings can repeat.
        <span aria-hidden key={index}>
          <span css={styles.textBlock}>
            {index === 0 && '('}
            {player.actionType === 'card' && <Card player={player} />}
            {time}
            {index === times.length - 1 && ')'}
          </span>
          {index !== times.length - 1 && ', '}
        </span>
      ))}
      <VisuallyHiddenText>{timesAccessible}</VisuallyHiddenText>
    </>
  );
};

export default ActionsTime;
