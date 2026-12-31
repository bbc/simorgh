import { use } from 'react';
import type { MouseEvent } from 'react';
import InlineLink from '#app/components/InlineLink';
import fragment from '#app/components/Fragment';
import Blocks from '#app/components/Blocks';
import useLiveLinkTracker from '#app/components/LivePagePromoExperiment/useLiveLinkTracker';
import { ServiceContext } from '#app/contexts/ServiceContext';
import {
  isNotModifiedLeftClick,
  isValidClick,
} from '#app/hooks/useClickTrackerHandler/clickTypes';
import makeRelativeUrlPath from '#lib/utilities/makeRelativeUrlPath';
import type { OptimoBlock } from '#models/types/optimo';

const componentsToRender = { fragment };

type Props = {
  locator: string;
  isExternal?: boolean;
  blocks: OptimoBlock[];
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  'data-static-reverb-click'?: string;
};

const getLinkText = (blocks: OptimoBlock[]) =>
  (blocks?.[0]?.model as { text?: string } | undefined)?.text ?? null;

const UrlLinkBlock = ({
  locator,
  isExternal,
  blocks,
  onClick,
  'data-static-reverb-click': staticClickTracking,
}: Props) => {
  const { externalLinkText } = use(ServiceContext);
  const trackLiveLink = useLiveLinkTracker();

  const handleClick = async (event: MouseEvent<HTMLElement>) => {
    onClick?.(event);
    if (event.defaultPrevented || !isValidClick(event)) return;

    const { href } = event.currentTarget as HTMLAnchorElement;
    const optimizely = trackLiveLink(href, event);
    if (!optimizely || !isNotModifiedLeftClick(event)) return;

    event.preventDefault();
    try {
      await optimizely.close();
    } finally {
      window.location.assign(href);
    }
  };

  return (
    <InlineLink
      to={makeRelativeUrlPath(locator)}
      aria-label={
        isExternal ? `${getLinkText(blocks)}${externalLinkText}` : undefined
      }
      onClick={handleClick}
      data-static-reverb-click={staticClickTracking}
    >
      <Blocks blocks={blocks} componentsToRender={componentsToRender} />
    </InlineLink>
  );
};

export default UrlLinkBlock;
