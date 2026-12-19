import './cyr.module.scss';
import withThemeProvider from '#app/components/ThemeProviderSCSSModules/withThemeProvider';
import brandSVG from '../../chameleonLogos/uzbek';

const uzbekcyrTheme = {
  brandSVG,
};

export default withThemeProvider(uzbekcyrTheme, 'uzbek-cyr');
