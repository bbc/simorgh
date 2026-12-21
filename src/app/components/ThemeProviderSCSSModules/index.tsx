import { useEffect, type PropsWithChildren } from 'react';
import useIsIOSStandalone from '#app/hooks/useIsIOSStandalone';
import defaultServiceVariants from '../../lib/config/services/defaultServiceVariants';
import {
  ServicesVariantsProps,
  ServicesWithVariants,
  Variants,
} from '../../models/types/global';
import { LoadableTheme } from '../../models/types/theming';
import themes from './themes/loadableConfig';
import './typographyAliases.scss';

// next/dynamic returns a React.forwardRef object ({ $$typeof, render }) rather than a plain function.
// Checking for 'render' distinguishes a single loadable theme from a variant map e.g. { cyr: ..., lat: ... }.
const isLoadableTheme = (theme: unknown): theme is LoadableTheme =>
  theme !== null && typeof theme === 'object' && 'render' in theme;

type Props = Omit<ServicesVariantsProps, 'variant'> & {
  variant?: Variants | null;
};

export const ThemeProvider = ({
  children,
  service,
  variant,
}: PropsWithChildren<Props>) => {
  const isIOSStandalone = useIsIOSStandalone();

  useEffect(() => {
    const html = document.documentElement;

    if (isIOSStandalone) {
      html.setAttribute('data-is-ios-standalone', 'true');
    } else {
      html.removeAttribute('data-is-ios-standalone');
    }

    return () => html.removeAttribute('data-is-ios-standalone');
  }, [isIOSStandalone]);

  let LoadableContextProvider: LoadableTheme | undefined;

  const serviceVariant: Variants = variant || defaultServiceVariants[service];
  const serviceTheme = themes[service];

  if (isLoadableTheme(serviceTheme)) {
    LoadableContextProvider = serviceTheme;
  } else if (serviceVariant !== 'default') {
    LoadableContextProvider =
      serviceTheme[serviceVariant as ServicesWithVariants['variant']];
  }

  if (!LoadableContextProvider) {
    return null;
  }

  return <LoadableContextProvider>{children}</LoadableContextProvider>;
};

export default ThemeProvider;
