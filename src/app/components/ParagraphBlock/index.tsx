import { use } from 'react';
import clsx from 'clsx';
import Paragraph from '#app/components/Paragraph';
import fragment from '#app/components/Fragment';
import Blocks from '#app/components/Blocks';
import UrlLinkBlock from '#app/components/UrlLinkBlock';
import InlineTextBlock from '#app/components/InlineTextBlock';
import { ServiceContext } from '#app/contexts/ServiceContext';
import type { OptimoBlock } from '#models/types/optimo';
import styles from './index.module.scss';

const componentsToRender = {
  fragment,
  urlLink: UrlLinkBlock,
  inline: InlineTextBlock,
};

type Props = {
  blocks: OptimoBlock[];
  className?: string;
  isArticleBody?: boolean;
};

const ParagraphBlock = ({
  blocks,
  className,
  isArticleBody = false,
}: Props) => {
  const { dir } = use(ServiceContext);

  return (
    <div className={styles.layout}>
      <Paragraph
        legacy
        dir={dir}
        className={clsx(styles.paragraph, className)}
        data-sticky-nav-anchor={isArticleBody || undefined}
      >
        <Blocks blocks={blocks} componentsToRender={componentsToRender} />
      </Paragraph>
    </div>
  );
};

export default ParagraphBlock;
