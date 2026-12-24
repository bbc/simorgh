import type { ComponentProps } from 'react';
import clsx from 'clsx';
import Blocks from '../Blocks';
import Fragment from '../Fragment';
import Heading from '../Heading';
import legacyHeadingStyles from '../Heading/legacy.module.scss';
import styles from './index.module.scss';

type HeadlineBlock = {
  model?: {
    blocks?:
      | readonly ({
          model?: {
            blocks?: ComponentProps<typeof Blocks>['blocks'] | null;
          } | null;
        } | null)[]
      | null;
  } | null;
} | null;

type FauxHeadlineProps = {
  blocks?: readonly HeadlineBlock[] | null;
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
