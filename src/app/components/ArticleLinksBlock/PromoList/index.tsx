import useClickTrackerHandler from '#app/hooks/useClickTrackerHandler';
import { ViewTracker } from '#app/lib/analyticsUtils/types';
import { OptimoBlock } from '#app/models/types/optimo';
import Promo from '../Promo';
import styles from './index.module.scss';

interface PromoListProps {
  blocks: OptimoBlock[];
  viewTracker?: ViewTracker;
  clickTracker?: ReturnType<typeof useClickTrackerHandler>;
}

const PromoList = ({ blocks, viewTracker, clickTracker }: PromoListProps) => {
  const listBlocks = blocks.slice(0, 3);

  return (
    <div className={styles.promo} {...viewTracker}>
      <ul>
        {listBlocks.map((block, index) => {
          return (
            <li
              className={styles.list}
              // biome-ignore lint/suspicious/noArrayIndexKey: These blocks have no stable identifiers.
              key={index}
            >
              <Promo block={block} clickTracker={clickTracker} />
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default PromoList;
