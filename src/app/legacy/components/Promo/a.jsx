import { css } from '@emotion/react';
import styled from '@emotion/styled';
import oncePerTheme from '#app/components/ThemeProvider/oncePerTheme';

const getStyles = oncePerTheme(
  ({ isDarkUi, palette }) => css`
    color: ${isDarkUi ? palette.GREY_2 : palette.GREY_10};
    text-decoration: none;
    display: block;
    &:hover,
    &:focus {
      text-decoration: underline;
    }
    &:visited {
      color: ${isDarkUi ? palette.GREY_4 : palette.GREY_6};
    }
    &:before {
      position: absolute;
      bottom: 0;
      top: 0;
      left: 0;
      right: 0;
      content: '';
    }
  `,
);

const A = styled.a(({ theme }) => getStyles(theme));

// TODO: event tracking
export default A;
