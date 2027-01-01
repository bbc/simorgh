import './lat.module.scss';
import withThemeProvider from '#app/components/ThemeProviderSCSSModules/withThemeProvider';
import brandSVG from '../../chameleonLogos/uzbek';

const uzbeklatTheme = {
  brandSVG,
};

export default withThemeProvider(uzbeklatTheme, 'uzbek-lat');
