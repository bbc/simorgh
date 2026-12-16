import { ServiceTheme } from '#app/models/types/theming';
import { GHOST, WHITE, POSTBOX, POSTBOX_30 } from '../palette';
import arabicScript from '../fontScripts/arabic';
import { REITH_QALAM_BOLD, REITH_QALAM_REGULAR } from '../fontFaces';
import reithQalamFontVariants from '../fontVariants/reithQalam';
import withThemeProvider from '../withThemeProvider';
import brandSVG from '../chameleonLogos/arabic';

const arabicFontFamily =
  '"BBC Reith Qalam", "Arabic Geeza fallback", "Arabic Noto fallback", "Arabic Tahoma fallback", "Times New Roman", Arial, Verdana, Geneva, Helvetica, sans-serif';

export const theme: ServiceTheme = {
  palette: {
    BRAND_BACKGROUND: POSTBOX,
    BRAND_LOGO: WHITE,
    BRAND_FOREGROUND: GHOST,
    BRAND_HIGHLIGHT: WHITE,
    BRAND_BORDER: POSTBOX_30,
  },
  typography: {
    script: arabicScript,
    fontVariants: {
      sans: {
        regular: {
          ...reithQalamFontVariants.sans.regular,
          fontFamily: arabicFontFamily,
        },
        bold: {
          ...reithQalamFontVariants.sans.bold,
          fontFamily: arabicFontFamily,
        },
      },
    },
    fontFaces: [REITH_QALAM_REGULAR, REITH_QALAM_BOLD],
  },
  brandSVG,
};

export default withThemeProvider(theme);
