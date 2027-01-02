import type { ReactNode, FC } from 'react';
import { use } from 'react';
import {
  Global,
  Theme,
  ThemeProvider as EmotionThemeProvider,
} from '@emotion/react';
import useIsPWA from '#app/hooks/useIsPWA';
import isDarkUiPage from '#app/lib/utilities/isDarkUIPage';
import { ServiceTheme } from '#app/models/types/theming';
import focusIndicator from './focusIndicator';
import { RequestContext } from '../../contexts/RequestContext';
import getThemeConfig from './getThemeConfig';
import mergeThemeWithPWATypography from './themes/mergeThemeWithPWATypography';

// A service only has a handful of themes, and none of them vary by request.
// Every element styled by Emotion reads the theme, so keeping each one the same
// object lets styles be reused between elements, renders and requests.
const createThemeGetter = (
  baseTheme: ServiceTheme,
  pwaTheme?: Partial<ServiceTheme>,
) => {
  const themes: Record<string, Theme> = {};

  return ({
    isPWA,
    isDarkUi,
    isLite,
  }: {
    isPWA: boolean;
    isDarkUi: boolean;
    isLite: boolean;
  }) => {
    themes[`${isPWA}-${isDarkUi}-${isLite}`] ??= getThemeConfig({
      ...(isPWA && pwaTheme
        ? mergeThemeWithPWATypography({ baseTheme, pwaTheme })
        : baseTheme),
      isDarkUi,
      isLite,
    });

    return themes[`${isPWA}-${isDarkUi}-${isLite}`];
  };
};

type Props = {
  children: ReactNode;
};

const withThemeProvider = (
  baseTheme: ServiceTheme,
  pwaTheme?: Partial<ServiceTheme>,
) => {
  const getTheme = createThemeGetter(baseTheme, pwaTheme);

  const ThemeProvider: FC<Props> = ({ children }) => {
    const { isAmp, isLite, pageType, primaryMediaType } = use(RequestContext);

    const isPWA = useIsPWA();

    return (
      <EmotionThemeProvider
        theme={getTheme({
          isPWA,
          isDarkUi: isDarkUiPage({ pageType, primaryMediaType }),
          isLite,
        })}
      >
        {children}
        {isAmp && <Global styles={baseTheme.typography.fontFaces} />}
        <Global styles={focusIndicator} />
      </EmotionThemeProvider>
    );
  };

  return ThemeProvider;
};

export default withThemeProvider;
