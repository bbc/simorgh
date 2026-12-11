import type { MouseEvent } from 'react';
import { use } from 'react';

import { ServiceContext } from '#app/contexts/ServiceContext';
import Blocks from '#app/legacy/containers/Blocks';
import makeRelativeUrlPath from '#app/lib/utilities/makeRelativeUrlPath';
import { OptimoBlock } from '#app/models/types/optimo';
import fragment from '../Fragment';
import styles from './index.style';

const componentsToRender = { fragment };

const DecoratedInlineLink = ({
  locator,
  isExternal,
  blocks,
  onClick,
}: Props) => {
  const { externalLinkText } = use(ServiceContext);

  const linkText =
    (blocks?.[0]?.model as { text?: string } | undefined)?.text ?? null;

  return (
    <a
      css={styles.InlineLink}
      href={makeRelativeUrlPath(locator)}
      className="focusIndicatorReducedWidth"
      {...(isExternal
        ? { 'aria-label': `${linkText}${externalLinkText}` }
        : {})}
      {...(onClick ? { onClick } : {})}
    >
      <Blocks blocks={blocks} componentsToRender={componentsToRender} />
    </a>
  );
};

type Props = {
  locator: string;
  isExternal: boolean;
  blocks: OptimoBlock[];
  onClick?: (event: MouseEvent) => void;
};

export default DecoratedInlineLink;
