import styled from '@emotion/styled';

import { GEL_SPACING } from '#psammead/gel-foundations/src/spacings';

export const MediaIndicatorWrapper = styled.div`
  display: inline-block;
  padding-right: ${GEL_SPACING};
`;

export const MediaIndicatorAlignment = styled.div`
  display: flex;
  align-items: center;
  height: 100%;
  > .external-svg {
    @media screen and (forced-colors: active) {
      color: canvasText;
    }
  }
`;
