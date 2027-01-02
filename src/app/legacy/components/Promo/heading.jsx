import { css } from '@emotion/react';
import styled from '@emotion/styled';
import oncePerTheme from '#app/components/ThemeProvider/oncePerTheme';

const getStyles = oncePerTheme(
  ({ fontVariants, fontSizes, palette, spacings }) => css`
    ${fontVariants.serifMedium}
    ${fontSizes.bodyCopy}
      color: ${palette.EBON};
    margin-top: 0;
    margin-bottom: ${`${spacings.FULL}rem`};
  `,
);

const Heading = styled.h2(({ theme }) => getStyles(theme));

export default Heading;
