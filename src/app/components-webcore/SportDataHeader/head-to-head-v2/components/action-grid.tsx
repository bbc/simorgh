import type { ReactNode } from 'react';
import styles from '../index.module.scss';

interface ActionGridProps {
  children: ReactNode;
}

const ActionGrid = ({ children }: ActionGridProps) => (
  <div className={styles.actionGrid}>{children}</div>
);

export default ActionGrid;
