import fragment from '#app/components/Fragment';
import Blocks from '#app/components/Blocks';
import UrlLinkBlock from '#app/components/UrlLinkBlock';
import inline from '#app/components/InlineTextBlock';
import { BulletedListItem } from '../../../components/BulletedList';

const withClickHandler = (Component, clickHandler) => props => (
  <Component {...props} onClick={clickHandler} />
);

const BulletedListItemContainer = ({
  blocks,
  onClick,
  urlLinkComponent = UrlLinkBlock,
  inlineComponent = inline,
}) => {
  const contentBlocks = blocks.map(block => block.model.blocks || block).flat();

  return (
    <BulletedListItem>
      <Blocks
        blocks={contentBlocks}
        componentsToRender={{
          fragment,
          inline: inlineComponent,
          urlLink: onClick
            ? withClickHandler(urlLinkComponent, onClick)
            : urlLinkComponent,
        }}
      />
    </BulletedListItem>
  );
};

export default BulletedListItemContainer;
