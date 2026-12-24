import clsx from 'clsx';
import type { CSSProperties, ReactElement } from 'react';
import type { FooterLink } from '../../../models/types/serviceConfig';
import Link from '../Link';
import styles from './index.module.scss';

type Props = {
  elements?: (ReactElement | null)[];
  trustProjectLink?: FooterLink;
  extraLinks?: boolean;
};

type ListStyles = CSSProperties & {
  '--footer-list-rows-2': string;
  '--footer-list-rows-3': string;
  '--footer-list-rows-4': string;
  '--footer-list-rows-5': string;
};

const List = ({ elements = [], trustProjectLink, extraLinks }: Props) => {
  const getGridRows = (columns: number) => {
    const rowCount =
      Math.ceil(elements.length / columns) + (trustProjectLink ? 1 : 0);
    return rowCount ? `repeat(${rowCount}, auto)` : 'none';
  };

  const gridRows: ListStyles = {
    '--footer-list-rows-2': getGridRows(2),
    '--footer-list-rows-3': getGridRows(3),
    '--footer-list-rows-4': getGridRows(4),
    '--footer-list-rows-5': getGridRows(5),
  };

  return (
    <ul
      role="list"
      className={clsx(
        styles.list,
        trustProjectLink && styles.listWithTrustProjectLink,
        extraLinks && styles.listExtraLinks,
      )}
      style={gridRows}
    >
      {trustProjectLink && (
        <li className={styles.listItem}>
          <Link text={trustProjectLink.text} href={trustProjectLink.href} />
        </li>
      )}
      {elements.map((elem, index) => (
        // eslint-disable-next-line react/no-array-index-key
        <li key={index}>{elem}</li>
      ))}
    </ul>
  );
};

export default List;
