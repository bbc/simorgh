/* eslint-disable jsx-a11y/aria-role */
import { RedCardSVG, SecondYellowCardSVG } from '#app/components/icons';
import styles from '../index.module.scss';
import type { PlayerActions } from '../types';

interface CardProps {
  player: PlayerActions;
}

const Card = ({ player }: CardProps) => (
  <div className={styles.cardContainer} role="text">
    {player.actions[0].type === 'Red Card' ? (
      <span className={styles.redCard} aria-hidden data-testid="red-card-img">
        <RedCardSVG />
      </span>
    ) : (
      <span
        className={styles.yellowCard}
        aria-hidden
        data-testid="second-yellow-card-img"
      >
        <SecondYellowCardSVG />
      </span>
    )}
  </div>
);

export default Card;
