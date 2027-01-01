import './lat.module.scss';
import withThemeProvider from '#app/components/ThemeProviderSCSSModules/withThemeProvider';
import brandSVG from '../../chameleonLogos/serbian';

const serbianlatTheme = {
  brandSVG,
};

export default withThemeProvider(serbianlatTheme, 'serbian-lat');
