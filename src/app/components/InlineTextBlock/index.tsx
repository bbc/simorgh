import fragment from '#app/components/Fragment';
import InlineSpan from '#app/components/InlineSpan';
import Blocks from '#app/components/Blocks';
import UrlLinkBlock from '#app/components/UrlLinkBlock';
import type { OptimoBlock } from '#models/types/optimo';

const componentsToRender = { fragment, urlLink: UrlLinkBlock };

type Props = {
  blocks: OptimoBlock[];
  language?: string;
};

const InlineTextBlock = ({ blocks, language }: Props) => (
  <InlineSpan lang={language}>
    <Blocks blocks={blocks} componentsToRender={componentsToRender} />
  </InlineSpan>
);

export default InlineTextBlock;
