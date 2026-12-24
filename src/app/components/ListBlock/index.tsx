import type { ComponentProps } from 'react';
import clsx from 'clsx';
import useViewTracker from '#hooks/useViewTracker';
import useClickTrackerHandler from '#hooks/useClickTrackerHandler';
import Blocks from '#app/components/Blocks';
import { BulletedList } from '#app/components/BulletedList';
import ListItemBlock from '#app/components/ListItemBlock';
import type { OptimoBlock } from '#models/types/optimo';
import styles from './index.module.scss';

type Props = {
  blocks: OptimoBlock[];
  className?: string;
  blockGroupType?: string;
  blockGroupIndex?: number;
  bulletPointShape?: string;
  bulletPointColour?: string;
};

type ListItemBlockProps = ComponentProps<typeof ListItemBlock>;

const withClickTracking =
  (clickTracking: Partial<ListItemBlockProps>) =>
  (props: ListItemBlockProps) => (
    <ListItemBlock {...props} {...clickTracking} />
  );

const ListBlock = ({
  blocks,
  className,
  blockGroupType,
  blockGroupIndex,
  bulletPointShape,
  bulletPointColour,
}: Props) => {
  const eventTrackingData = {
    componentName: `bullet${blockGroupIndex}`,
    format: 'CHD=bullet',
  };
  const viewTracker = useViewTracker(eventTrackingData);
  const clickTracking = useClickTrackerHandler(eventTrackingData);

  const isListWithLink = blockGroupType === 'listWithLink';

  return (
    <div className={clsx(styles.layout, className)}>
      <BulletedList
        bulletPointShape={bulletPointShape}
        bulletPointColour={bulletPointColour}
        {...(isListWithLink && viewTracker)}
      >
        <Blocks
          blocks={blocks}
          componentsToRender={{
            listItem: isListWithLink
              ? withClickTracking(clickTracking)
              : ListItemBlock,
          }}
        />
      </BulletedList>
    </div>
  );
};

export default ListBlock;
