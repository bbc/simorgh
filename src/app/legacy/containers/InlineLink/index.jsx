import { use } from 'react';
import InlineLink from '#app/components/InlineLink';
import pathOr from 'ramda/src/pathOr';
import makeRelativeUrlPath from '#lib/utilities/makeRelativeUrlPath';
import useLiveLinkTracker from '#app/components/LivePagePromoExperiment/useLiveLinkTracker';
import {
  isNotModifiedLeftClick,
  isValidClick,
} from '#app/hooks/useClickTrackerHandler/clickTypes';
import { ServiceContext } from '../../../contexts/ServiceContext';
import Blocks from '../Blocks';
import fragment from '../Fragment';

const componentsToRender = { fragment };

const InlineLinkContainer = ({ locator, isExternal, blocks, onClick }) => {
  const { externalLinkText } = use(ServiceContext);
  const trackLiveLink = useLiveLinkTracker();

  const linkText = pathOr(null, [0, 'model', 'text'], blocks);
  return (
    <InlineLink
      to={makeRelativeUrlPath(locator)}
      aria-label={isExternal ? `${linkText}${externalLinkText}` : null}
      onClick={async event => {
        if (onClick) {
          onClick(event);
        }
        if (event.defaultPrevented || !isValidClick(event)) return;

        const { href } = event.currentTarget;
        const optimizely = trackLiveLink(href);
        if (!optimizely || !isNotModifiedLeftClick(event)) return;

        event.preventDefault();
        try {
          await optimizely.close();
        } finally {
          window.location.assign(href);
        }
      }}
    >
      <Blocks blocks={blocks} componentsToRender={componentsToRender} />
    </InlineLink>
  );
};

export default InlineLinkContainer;
