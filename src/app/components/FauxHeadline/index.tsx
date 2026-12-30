import clsx from 'clsx';
import type { OptimoBlock } from '#models/types/optimo';
import Blocks from '../Blocks';
import Fragment from '../Fragment';
import Heading from '../Heading';
import legacyHeadingStyles from '../Heading/legacy.module.scss';
import styles from './index.module.scss';

type ParagraphBlock = OptimoBlock & { model: { blocks?: OptimoBlock[] } };
type TextBlock = OptimoBlock & { model: { blocks?: ParagraphBlock[] } };

type FauxHeadlineProps = {
  blocks?: TextBlock[];
};

const componentsToRender = { fragment: Fragment };

const FauxHeadline = ({ blocks }: FauxHeadlineProps) => {
  const fragments = blocks?.[0]?.model?.blocks?.[0]?.model?.blocks;

  if (!Array.isArray(fragments)) return null;

  return (
    <div className={styles.layout}>
      <Heading
        as="strong"
        level={1}
        fontVariant="serifMedium"
        size="canon"
        className={clsx(
          legacyHeadingStyles.headline,
          legacyHeadingStyles.fauxHeadline,
        )}
      >
        <Blocks blocks={fragments} componentsToRender={componentsToRender} />
      </Heading>
    </div>
  );
};

export default FauxHeadline;
