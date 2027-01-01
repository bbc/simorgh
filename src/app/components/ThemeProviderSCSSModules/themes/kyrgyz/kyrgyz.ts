import './kyrgyz.module.scss';
import withThemeProvider from '#app/components/ThemeProviderSCSSModules/withThemeProvider';
import brandSVG from '../../chameleonLogos/kyrgyz';

const kyrgyzTheme = {
  brandSVG,
};

export default withThemeProvider(kyrgyzTheme, 'kyrgyz');
