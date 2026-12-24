import clsx from 'clsx';
import Heading from '#app/components/Heading';
import idSanitiser from '#lib/utilities/idSanitiser';
import Fragment from '#app/components/Fragment';
import Blocks from '#app/components/Blocks';
import InlineTextBlock from '#app/components/InlineTextBlock';
import legacyHeadingStyles from '#app/components/Heading/legacy.module.scss';
import type { OptimoBlock } from '#models/types/optimo';
import styles from './index.module.scss';

export type HeadingTextBlock = Omit<OptimoBlock, 'model'> & {
  model: { blocks: OptimoBlock[] };
};

type ParagraphModel = { text?: string; blocks?: OptimoBlock[] };

type Props = {
  blocks?: HeadingTextBlock[];
  type: string;
  className?: string;
};

const componentsToRender = { fragment: Fragment, inline: InlineTextBlock };

const emptyBlocks: HeadingTextBlock[] = [
  { type: 'text', model: { blocks: [{ type: 'paragraph', model: {} }] } },
];

const SKIP_LINK_TARGET_ID = 'content';

const HeadingBlock = ({ blocks = emptyBlocks, type, className }: Props) => {
  const { text, blocks: fragments } = blocks[0].model.blocks[0]
    .model as ParagraphModel;

  if (!Array.isArray(fragments)) {
    return null;
  }

  const isFirstBlock = (blocks[0].position?.[0] ?? 1) === 1;
  const isSubheadline = type === 'subheadline';
  const isPageHeadline = !isSubheadline && isFirstBlock;
  const subheadlineId = isSubheadline && text ? idSanitiser(text) : undefined;

  return (
    <div className={isSubheadline ? styles.mediumLayout : styles.largeLayout}>
      <Heading
        id={isPageHeadline ? SKIP_LINK_TARGET_ID : subheadlineId}
        tabIndex={isPageHeadline || isSubheadline ? -1 : undefined}
        as={isSubheadline || isFirstBlock ? undefined : 'strong'}
        level={isSubheadline ? 2 : 1}
        fontVariant={isSubheadline ? 'sansBold' : 'serifMedium'}
        size={isSubheadline ? 'trafalgar' : 'canon'}
        className={clsx(
          isSubheadline
            ? legacyHeadingStyles.subheading
            : [legacyHeadingStyles.headline, styles.headline],
          className,
        )}
      >
        <Blocks blocks={fragments} componentsToRender={componentsToRender} />
      </Heading>
    </div>
  );
};

export default HeadingBlock;
