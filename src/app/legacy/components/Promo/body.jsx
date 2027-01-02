import { css } from '@emotion/react';
import styled from '@emotion/styled';
import oncePerTheme from '#app/components/ThemeProvider/oncePerTheme';

const getStyles = oncePerTheme(
  ({ fontVariants, fontSizes, palette }) => css`
    ${fontVariants.sansRegular};
    ${fontSizes.bodyCopy};
    color: ${palette.EBON};
  `,
);

const P = styled.p(({ theme }) => getStyles(theme));

export default P;
