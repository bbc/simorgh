import {
  createContext,
  PropsWithChildren,
  use,
  useEffect,
  useMemo,
} from 'react';

import {
  ATIData,
  ResonanceBeaconConfig,
  ReverbBeaconConfig,
} from '#app/components/ATIAnalytics/types';
import { AccountContext } from '#app/contexts/AccountContext';
import { RequestContext } from '#app/contexts/RequestContext';
import { ServiceContext } from '#app/contexts/ServiceContext';
import getArticleFreshness from '#app/lib/analyticsUtils/getArticleFreshness';
import { buildAnalyticsParams } from '#app/lib/analyticsUtils/params/buildParams';
import setBbcPage from '#app/lib/analyticsUtils/setBbcPage';
import { ComponentExperimentProps, PageTypes } from '#app/models/types/global';
import {
  ARTICLE_PAGE,
  CORRESPONDENT_STORY_PAGE,
  HOME_PAGE,
  MEDIA_ARTICLE_PAGE,
  MEDIA_ASSET_PAGE,
  MOST_READ_PAGE,
  PHOTO_GALLERY_PAGE,
  STORY_PAGE,
} from '#app/routes/utils/pageTypes';
import getEnrichedArticleATIData from './getEnrichedArticleATIData';
import getEnrichedHomePageATIData from './getEnrichedHomePageATIData';
import getEnrichedMediaArticleATIData from './getEnrichedMediaArticleATIData';
import getEnrichedMostReadATIData from './getEnrichedMostReadATIData';

type ReverbParamsContextProps = {
  reverbParams: ReverbBeaconConfig;
  resonanceParams: ResonanceBeaconConfig | null;
  experimentProps?: ComponentExperimentProps;
};

export const ReverbParamsContext = createContext<ReverbParamsContextProps>(
  {} as ReverbParamsContextProps,
);

export type PageMetadata = {
  type: PageTypes;
  atiAnalytics?: ATIData;
};

type ReverbParamsProviderProps = {
  metadata?: PageMetadata;
  referenceTime?: number;
};

const getPageTypeHandler = pageType => {
  switch (pageType) {
    case ARTICLE_PAGE:
    case CORRESPONDENT_STORY_PAGE:
    case PHOTO_GALLERY_PAGE:
    case STORY_PAGE:
      return getEnrichedArticleATIData;
    case MEDIA_ARTICLE_PAGE:
    case MEDIA_ASSET_PAGE:
      return getEnrichedMediaArticleATIData;
    case MOST_READ_PAGE:
      return getEnrichedMostReadATIData;
    case HOME_PAGE:
      return getEnrichedHomePageATIData;
    default:
      return null;
  }
};

const getEnrichedATIData = ({ pageMetadata, serviceContext, pageType }) => {
  const pageTypeHandler = getPageTypeHandler(pageType);

  return pageTypeHandler
    ? pageTypeHandler({ pageMetadata, serviceContext })
    : pageMetadata?.atiAnalytics || {};
};

export const ReverbParamsContextProvider = ({
  children,
  metadata,
  referenceTime,
}: PropsWithChildren<ReverbParamsProviderProps>) => {
  const requestContext = use(RequestContext);
  const serviceContext = use(ServiceContext);
  const {
    isSignedIn,
    hashedUserId: hashedId,
    isPersonalisationOn,
  } = use(AccountContext);

  const enrichedAtiData = getEnrichedATIData({
    pageMetadata: metadata,
    serviceContext,
    pageType: requestContext?.pageType,
  });

  const { contentType, timeUpdated, pageIdentifier } = enrichedAtiData;
  const isArticlePage =
    requestContext?.pageType === ARTICLE_PAGE ||
    requestContext?.pageType === STORY_PAGE ||
    requestContext?.pageType === CORRESPONDENT_STORY_PAGE;
  const articleCohort = useMemo(
    () => ({
      pageIdentifier,
      freshness: isArticlePage
        ? getArticleFreshness({
            contentType,
            timeUpdated,
            referenceTime,
          })
        : undefined,
    }),
    [contentType, timeUpdated, pageIdentifier, referenceTime, isArticlePage],
  );

  const { reverbParams, resonanceParams } = buildAnalyticsParams({
    requestContext,
    serviceContext,
    atiData: {
      ...enrichedAtiData,
      articleFreshness: articleCohort.freshness,
    },
    isSignedIn,
    hashedId,
    isPersonalisationOn,
  });

  const {
    params: { page, user },
  } = reverbParams;

  useEffect(() => {
    setBbcPage({ page, user });
  }, [page, user]);

  const value = useMemo(
    () => ({
      reverbParams,
      resonanceParams,
      ...(enrichedAtiData?.experimentProps && {
        experimentProps: enrichedAtiData.experimentProps,
      }),
    }),
    [reverbParams, resonanceParams, enrichedAtiData?.experimentProps],
  );

  return (
    <ReverbParamsContext.Provider value={value}>
      {children}
    </ReverbParamsContext.Provider>
  );
};
