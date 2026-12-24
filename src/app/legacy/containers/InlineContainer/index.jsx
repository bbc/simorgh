import fragment from '#app/components/Fragment';
import InlineSpan from '#app/components/InlineSpan';
import Blocks from '#app/components/Blocks';
import InlineLink from '../InlineLink';

const componentsToRender = { fragment, urlLink: InlineLink };

const InlineContainer = ({ blocks, language }) => {
  return (
    <InlineSpan lang={language}>
      <Blocks blocks={blocks} componentsToRender={componentsToRender} />
    </InlineSpan>
  );
};

export default InlineContainer;
