import StoryPromoList, { StoryPromoListItem } from '.';
import readme from './README.md';
import metadata from './metadata.json';

export default {
  title: 'Components/StoryPromoList',
  component: StoryPromoList,
  parameters: { docs: { readme }, metadata },
};

export const Default = {
  render: () => (
    <StoryPromoList>
      <StoryPromoListItem>First story</StoryPromoListItem>
      <StoryPromoListItem>Second story</StoryPromoListItem>
    </StoryPromoList>
  ),
};
