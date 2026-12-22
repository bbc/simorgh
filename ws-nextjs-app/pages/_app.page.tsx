import { AppProps } from 'next/app';
import { useEffect } from 'react';

import ErrorPage from '#app//pages/ErrorPage/ErrorPage';
import { ATIData } from '#app/components/ATIAnalytics/types';
import ReturnVisitTracking from '#app/components/LivePagePromoExperiment/ReturnVisitTracking';
import PageWrapper from '#app/components/PageLayoutWrapper';
import ThemeProvider from '#app/components/ThemeProvider';
import ThemeProviderSCSSModules from '#app/components/ThemeProviderSCSSModules';
import { AccountProvider } from '#app/contexts/AccountContext';
import AppOptimizelyProvider from '#app/contexts/AppOptimizelyProvider';
import { EventTrackingContextProvider } from '#app/contexts/EventTrackingContext';
import { RequestContextProvider } from '#app/contexts/RequestContext';
import { ReverbParamsContextProvider } from '#app/contexts/ReverbParamsContext';
import { ServiceContextProvider } from '#app/contexts/ServiceContext';
import { ToggleContextProvider } from '#app/contexts/ToggleContext';
import { UserContextProvider } from '#app/contexts/UserContext';
import useIsIOSStandalone from '#app/hooks/useIsIOSStandalone';
import { IdctaConfig } from '#app/models/types/account';
import {
  Navigation,
  PageTypes,
  ServerSideExperiment,
  Services,
  Toggles,
  Variants,
} from '#app/models/types/global';

interface Props {
  pageProps: {
    articleFreshnessReferenceTime?: number;
    bbcOrigin?: string;
    cspHeader?: string | null;
    id?: string;
    isAmp: boolean;
    isApp?: boolean;
    isLite?: boolean;
    isAvEmbeds?: boolean;
    nonce?: string | null;
    serverSideExperiments: ServerSideExperiment[] | null;
    pageData: {
      metadata: {
        type: PageTypes;
        atiAnalytics?: ATIData;
      };
      primaryMediaType?: string | null;
    };
    pageLang?: string;
    pageType: PageTypes;
    pathname: string;
    service: Services;
    showAdsBasedOnLocation: boolean;
    showCookieBannerBasedOnCountry?: boolean;
    status: number;
    toggles: Toggles;
    navItems: Navigation[] | null;
    variant?: Variants;
    isUK?: boolean;
    country?: string | null;
    idctaConfig: IdctaConfig | null;
  };
}

const IOSStandaloneDocumentAttribute = () => {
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

  return null;
};

export default function CustomApp({
  Component,
  pageProps,
  router,
}: AppProps<Props['pageProps']>) {
  if (!pageProps.service) {
    return <Component {...pageProps} />;
  }

  const {
    articleFreshnessReferenceTime,
    bbcOrigin,
    cspHeader = null,
    id,
    isAmp,
    isApp = false,
    isLite = false,
    isAvEmbeds = false,
    nonce = null,
    serverSideExperiments = null,
    pageData,
    pageLang = '',
    pageType,
    pathname,
    service,
    showAdsBasedOnLocation,
    showCookieBannerBasedOnCountry = true,
    status,
    toggles,
    variant,
    isUK,
    country,
    idctaConfig = null,
    navItems,
  } = pageProps;

  const {
    metadata: { atiAnalytics = undefined } = {},
    primaryMediaType = null,
  } = pageData ?? {};

  const RenderChildrenOrError =
    status === 200 ? (
      <Component {...pageProps} />
    ) : (
      <ErrorPage errorCode={status || 500} />
    );

  return (
    <ToggleContextProvider toggles={toggles}>
      <ServiceContextProvider
        service={service}
        variant={variant}
        pageLang={pageLang}
      >
        <RequestContextProvider
          bbcOrigin={bbcOrigin}
          cspHeader={cspHeader}
          id={id}
          isAmp={isAmp}
          isApp={isApp}
          isLite={isLite}
          nonce={nonce}
          pageType={pageType}
          service={service}
          statusCode={status}
          pathname={pathname}
          variant={variant}
          showAdsBasedOnLocation={showAdsBasedOnLocation}
          showCookieBannerBasedOnCountry={showCookieBannerBasedOnCountry}
          serverSideExperiments={serverSideExperiments}
          country={country}
          isUK={isUK ?? false}
          primaryMediaType={primaryMediaType}
        >
          <IOSStandaloneDocumentAttribute />
          <AppOptimizelyProvider>
            {status === 200 && (
              <ReturnVisitTracking
                pageType={pageType}
                url={router.asPath?.split('#')[0] ?? pathname}
              />
            )}
            <AccountProvider initialConfig={idctaConfig}>
              <ReverbParamsContextProvider
                metadata={pageData?.metadata}
                referenceTime={articleFreshnessReferenceTime}
              >
                <EventTrackingContextProvider atiData={atiAnalytics}>
                  {isAvEmbeds ? (
                    <ThemeProviderSCSSModules
                      service={service}
                      variant={variant}
                    >
                      <ThemeProvider service={service} variant={variant}>
                        {RenderChildrenOrError}
                      </ThemeProvider>
                    </ThemeProviderSCSSModules>
                  ) : (
                    <UserContextProvider>
                      <ThemeProviderSCSSModules
                        service={service}
                        variant={variant}
                      >
                        <ThemeProvider service={service} variant={variant}>
                          <PageWrapper
                            navItems={navItems}
                            pageData={pageData}
                            status={status}
                          >
                            {RenderChildrenOrError}
                          </PageWrapper>
                        </ThemeProvider>
                      </ThemeProviderSCSSModules>
                    </UserContextProvider>
                  )}
                </EventTrackingContextProvider>
              </ReverbParamsContextProvider>
            </AccountProvider>
          </AppOptimizelyProvider>
        </RequestContextProvider>
      </ServiceContextProvider>
    </ToggleContextProvider>
  );
}
