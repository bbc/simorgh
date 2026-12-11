import styled from '@emotion/styled';

import { mediaIcons } from '#app/components/icons/shared';
import { GEL_SPACING } from '#psammead/gel-foundations/src/spacings';

const StyledMediaIndicator = styled.div`
  color: ${props => props.theme.palette.EBON};
  background-color: ${props => props.theme.palette.WHITE};
  ${({ theme: { fontVariants } }) => fontVariants.sansRegular};
  ${({ theme: { fontSizes } }) => fontSizes.minion};

  ${({ isInline, dir }) =>
    isInline
      ? `
          display: inline-block;
          vertical-align: middle;
          padding-${dir === 'rtl' ? 'left' : 'right'}: ${GEL_SPACING};
        `
      : `
          display: block;
        `}
`;

const FlexWrapper = styled.div`
  display: flex;
  align-items: center;
  height: 100%;
`;

const MediaIndicator = ({
  type = 'video',
  dir = 'ltr',
  isInline = false,
  children = null,
}) => (
  <StyledMediaIndicator
    data-e2e="media-indicator"
    aria-hidden="true"
    dir={dir}
    isInline={isInline}
  >
    <FlexWrapper>
      {mediaIcons[type]}
      {children}
    </FlexWrapper>
  </StyledMediaIndicator>
);

export default MediaIndicator;
