import { Fragment } from 'react';
import type { JSXElementConstructor } from 'react';
import type { OptimoBlock } from '#models/types/optimo';
import styles from './index.module.scss';

type RenderableBlock = Omit<OptimoBlock, 'id' | 'type'> & {
  id?: string | null;
  type?: string | null;
  simorghMetadata?: { clear?: boolean };
};

type BlocksProps = {
  blocks: readonly RenderableBlock[];
  componentsToRender?: Partial<
    Record<string, JSXElementConstructor<never>>
  > | null;
};

const Blocks = ({ blocks, componentsToRender }: BlocksProps) =>
  blocks.map((block, index) => {
    const { type, model, id, position, blockGroupType, blockGroupIndex } =
      block;

    if (!componentsToRender || !type) return null;

    const Renderer = componentsToRender[type];
    if (!Renderer) return null;

    const props = {
      position,
      type,
      typeOfPreviousBlock: blocks[index - 1]?.type,
      blockGroupType,
      blockGroupIndex,
      ...model,
    };

    // The feed's block type selects the renderer; its model shape varies by type.
    const Block = Renderer as JSXElementConstructor<typeof props>;
    const key = id ?? index;

    return block.simorghMetadata?.clear ? (
      <div className={styles.clearer} key={key}>
        <Block {...props} />
      </div>
    ) : (
      <Fragment key={key}>
        <Block {...props} />
      </Fragment>
    );
  });

export default Blocks;
