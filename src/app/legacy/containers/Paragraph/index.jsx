import { use } from 'react';

import styled from '@emotion/styled';

import fragment from '#app/components/Fragment';
import Paragraph from '#app/components/Paragraph';
import { GridItemMedium } from '#components/Grid';
import { GEL_GROUP_4_SCREEN_WIDTH_MIN } from '#psammead/gel-foundations/src/breakpoints';
import { GEL_SPACING_QUIN } from '#psammead/gel-foundations/src/spacings';
import { ServiceContext } from '../../../contexts/ServiceContext';
import Blocks from '../Blocks';
import Inline from '../InlineContainer';
import InlineLink from '../InlineLink';

const componentsToRender = { fragment, urlLink: InlineLink, inline: Inline };

const StyledParagraph = styled(Paragraph)`
  @media (min-width: ${GEL_GROUP_4_SCREEN_WIDTH_MIN}) {
    ${({ dir }) =>
      dir === 'ltr'
        ? `padding-right: ${GEL_SPACING_QUIN};`
        : `padding-left: ${GEL_SPACING_QUIN};`}
  }
`;

const ParagraphContainer = ({ blocks, className, isArticleBody = false }) => {
  const { dir } = use(ServiceContext);

  return (
    <GridItemMedium>
      <StyledParagraph
        legacy
        dir={dir}
        className={className}
        data-sticky-nav-anchor={isArticleBody || undefined}
      >
        <Blocks blocks={blocks} componentsToRender={componentsToRender} />
      </StyledParagraph>
    </GridItemMedium>
  );
};

export default ParagraphContainer;
