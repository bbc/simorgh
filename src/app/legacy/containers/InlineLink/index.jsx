import { use } from 'react';
import InlineLink from '#app/components/InlineLink';
import fragment from '#app/components/Fragment';
import makeRelativeUrlPath from '#lib/utilities/makeRelativeUrlPath';
import { ServiceContext } from '../../../contexts/ServiceContext';
import Blocks from '../Blocks';

const componentsToRender = { fragment };

const InlineLinkContainer = ({ locator, isExternal, blocks, onClick }) => {
  const { externalLinkText } = use(ServiceContext);

  const linkText = blocks?.[0]?.model?.text ?? null;
  return (
    <InlineLink
      to={makeRelativeUrlPath(locator)}
      aria-label={isExternal ? `${linkText}${externalLinkText}` : null}
      onClick={event => {
        if (onClick) {
          onClick(event);
        }
      }}
    >
      <Blocks blocks={blocks} componentsToRender={componentsToRender} />
    </InlineLink>
  );
};

export default InlineLinkContainer;
