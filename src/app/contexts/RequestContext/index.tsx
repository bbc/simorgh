/** @jsxImportSource react */
import { createContext, PropsWithChildren, useMemo } from 'react';
import {
  Environments,
  Platforms,
  PageTypes,
  Services,
  Variants,
  ServerSideExperiment,
} from '#app/models/types/global';
import getStatsDestination from './getStatsDestination';
import getOriginContext from './getOriginContext';
import getEnv from './getEnv';
import getMetaUrls from './getMetaUrls';

export type RequestContextProps = {
  ampLink: string;
  ampUkLink: string;
  ampNonUkLink: string;
  canonicalLink: string;
  canonicalUkLink: string;
  canonicalNonUkLink: string;
  env: Environments;
  id: string | null;
  isAmp: boolean;
  isApp: boolean;
  isLite: boolean;
  isUK: boolean;
  serverSideExperiments?: ServerSideExperiment[] | null;
  origin: string;
  pageType: PageTypes;
  derivedPageType: string | null;
  pathname: string;
  headerRendererEnv?: 'live' | 'test';
  platform: Platforms;
  service: Services;
  showAdsBasedOnLocation: boolean;
  showCookieBannerBasedOnCountry: boolean;
  statsDestination: string;
  destinationSiteId: number | null;
  statusCode: number | null;
  variant: Variants | null;
  country?: string | null;
  primaryMediaType: string | null;
  nonce?: string | null;
  cspHeader: string | null;
};

export const RequestContext = createContext<RequestContextProps>(
  {} as RequestContextProps,
);

type RequestProviderProps = {
  primaryMediaType?: string | null;
  bbcOrigin?: string | null;
  derivedPageType?: string | null;
  id?: string | null;
  isAmp?: boolean;
  isApp?: boolean;
  isLite?: boolean;
  pageType: PageTypes;
  pathname: string;
  headerRendererEnv?: 'live' | 'test';
  service: Services;
  showAdsBasedOnLocation?: boolean;
  showCookieBannerBasedOnCountry?: boolean;
  statusCode?: number | null;
  serverSideExperiments?: ServerSideExperiment[] | null;
  variant?: Variants | null;
  isUK?: boolean | null;
  country?: string | null;
  nonce?: string | null;
  cspHeader?: string | null;
};

export const RequestContextProvider = ({
  bbcOrigin = null,
  derivedPageType = null,
  children,
  id = null,
  isAmp = false,
  isApp = false,
  isLite = false,
  serverSideExperiments = null,
  pageType,
  pathname,
  headerRendererEnv,
  service,
  showAdsBasedOnLocation = false,
  showCookieBannerBasedOnCountry = true,
  country,
  nonce = null,
  cspHeader = null,
  statusCode = null,
  variant = null,
  isUK = null,
  primaryMediaType = null,
}: PropsWithChildren<RequestProviderProps>) => {
  const { origin } = getOriginContext(bbcOrigin);
  const env: Environments = getEnv(origin);
  const formattedIsUK = isUK ?? false;

  const getPlatform = (): Platforms => {
    switch (true) {
      case isApp:
        return 'app';
      case isAmp:
        return 'amp';
      case isLite:
        return 'lite';
      default:
        return 'canonical';
    }
  };

  const platform = getPlatform();

  const { destinationName: statsDestination, destinationSiteId } =
    getStatsDestination({
      isUK: platform === 'amp' ? true : formattedIsUK, // getDestination requires that statsDestination is a PS variant on AMP
      env,
      service,
    });

  const value = useMemo(
    () => ({
      env,
      id,
      isUK: formattedIsUK,
      origin,
      pageType,
      derivedPageType,
      isAmp,
      isApp,
      isLite,
      platform,
      statsDestination,
      destinationSiteId,
      statusCode,
      variant,
      showAdsBasedOnLocation,
      showCookieBannerBasedOnCountry,
      service,
      pathname,
      headerRendererEnv,
      ...getMetaUrls(origin, pathname),
      serverSideExperiments,
      country,
      nonce,
      cspHeader,
      primaryMediaType,
    }),
    [
      derivedPageType,
      env,
      formattedIsUK,
      id,
      isAmp,
      isApp,
      isLite,
      serverSideExperiments,
      origin,
      pageType,
      pathname,
      headerRendererEnv,
      platform,
      service,
      showAdsBasedOnLocation,
      showCookieBannerBasedOnCountry,
      statsDestination,
      destinationSiteId,
      statusCode,
      variant,
      country,
      cspHeader,
      nonce,
      primaryMediaType,
    ],
  );

  return (
    <RequestContext.Provider value={value}>{children}</RequestContext.Provider>
  );
};
