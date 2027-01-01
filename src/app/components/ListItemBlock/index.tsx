import type { ComponentProps, MouseEvent } from 'react';
import fragment from '#app/components/Fragment';
import Blocks from '#app/components/Blocks';
import UrlLinkBlock from '#app/components/UrlLinkBlock';
import InlineTextBlock from '#app/components/InlineTextBlock';
import { BulletedListItem } from '#app/components/BulletedList';
import type { OptimoBlock } from '#models/types/optimo';

type Props = {
  blocks: OptimoBlock[];
  onClick?: (event: MouseEvent<HTMLElement>) => void;
};

const withClickHandler =
  (onClick: Props['onClick']) =>
  (props: ComponentProps<typeof UrlLinkBlock>) => (
    <UrlLinkBlock {...props} onClick={onClick} />
  );

const getContentBlocks = (blocks: OptimoBlock[]) =>
  blocks.flatMap(
    block => (block.model as { blocks?: OptimoBlock[] })?.blocks || block,
  );

const ListItemBlock = ({ blocks, onClick }: Props) => (
  <BulletedListItem>
    <Blocks
      blocks={getContentBlocks(blocks)}
      componentsToRender={{
        fragment,
        inline: InlineTextBlock,
        urlLink: onClick ? withClickHandler(onClick) : UrlLinkBlock,
      }}
    />
  </BulletedListItem>
);

export default ListItemBlock;
