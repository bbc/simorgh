import styled from '@emotion/styled';
import pick from 'ramda/src/pick';
import { GEL_SPACING_TRPL } from '#psammead/gel-foundations/src/spacings';
import { GridItemMedium } from '#components/Grid';
import useViewTracker from '#hooks/useViewTracker';
import useClickTrackerHandler from '#hooks/useClickTrackerHandler';
import Blocks from '#app/components/Blocks';
import { BulletedList } from '../../../components/BulletedList';
import listItem from '../BulletedListItem';

const StyledGridItemMedium = styled(GridItemMedium)`
  margin-bottom: ${GEL_SPACING_TRPL};
`;

const withClickHandler = (Component, clickHandler) => props => (
  <Component {...props} {...clickHandler} />
);

const BulletedListContainer = ({
  blocks,
  className = '',
  blockGroupType,
  blockGroupIndex,
  listItemComponent = undefined,
  ...rest
}) => {
  const eventTrackingData = {
    componentName: `bullet${blockGroupIndex}`,
    format: 'CHD=bullet',
  };
  const viewTracker = useViewTracker(eventTrackingData);
  const handleClickTracking = useClickTrackerHandler(eventTrackingData);

  const listWithLinkViewTracker =
    blockGroupType === 'listWithLink' ? viewTracker : null;

  return (
    <StyledGridItemMedium {...(className ? { className } : undefined)}>
      <BulletedList
        {...pick(['bulletPointShape', 'bulletPointColour'], rest)}
        {...listWithLinkViewTracker}
      >
        <Blocks
          blocks={blocks}
          componentsToRender={{
            listItem:
              listItemComponent ||
              (blockGroupType === 'listWithLink'
                ? withClickHandler(listItem, handleClickTracking)
                : listItem),
          }}
        />
      </BulletedList>
    </StyledGridItemMedium>
  );
};

export default BulletedListContainer;
