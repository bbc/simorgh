/* eslint-disable jsx-a11y/aria-role */
import ActionsTime from './actions-time';
import styles from '../index.module.scss';
import type { PlayerActions, Alignment } from '../types';

interface ActionProps {
  contestantActions: PlayerActions[];
  alignment: Alignment;
}

const Action = ({ contestantActions, alignment }: ActionProps) => (
  <ul className={styles.actionList} data-alignment={alignment}>
    {contestantActions.map((player, index) => (
      // eslint-disable-next-line react/no-array-index-key
      <li className={styles.actionItem} data-alignment={alignment} key={index}>
        <span role="text">{player.playerName} </span>
        <ActionsTime player={player} />
      </li>
    ))}
  </ul>
);

export default Action;
