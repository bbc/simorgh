import { use } from 'react';
import Paragraph from '#app/components/Paragraph';
import styled from '@emotion/styled';
import { GEL_GROUP_4_SCREEN_WIDTH_MIN } from '#psammead/gel-foundations/src/breakpoints';
import { GEL_SPACING_QUIN } from '#psammead/gel-foundations/src/spacings';
import fragment from '#app/components/Fragment';
import { GridItemMedium } from '#components/Grid';
import Blocks from '#app/components/Blocks';
import UrlLinkBlock from '#app/components/UrlLinkBlock';
import Inline from '#app/components/InlineTextBlock';
import { ServiceContext } from '../../../contexts/ServiceContext';

const componentsToRender = { fragment, urlLink: UrlLinkBlock, inline: Inline };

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
