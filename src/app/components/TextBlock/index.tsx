import type { ComponentProps, JSXElementConstructor } from 'react';
import Blocks from '#app/components/Blocks';
import ParagraphBlock from '#app/components/ParagraphBlock';
import ListBlock from '#app/components/ListBlock';
import type { OptimoBlock } from '#models/types/optimo';

type Props = {
  blocks?: OptimoBlock[] | null;
  isArticleBody?: boolean;
  componentsToRender?: Partial<Record<string, JSXElementConstructor<never>>>;
};

const ArticleParagraphBlock = (
  props: ComponentProps<typeof ParagraphBlock>,
) => <ParagraphBlock {...props} isArticleBody />;

const TextBlock = ({
  blocks,
  isArticleBody = false,
  componentsToRender = {
    paragraph: isArticleBody ? ArticleParagraphBlock : ParagraphBlock,
    unorderedList: ListBlock,
    orderedList: ListBlock,
  },
}: Props) => {
  if (!blocks) return null;

  return <Blocks blocks={blocks} componentsToRender={componentsToRender} />;
};

export default TextBlock;
