import {
  CORRESPONDENT_STORY_PAGE,
  PHOTO_GALLERY_PAGE,
  STORY_PAGE,
} from '#app/routes/utils/pageTypes';

export default ({ pageMetadata, serviceContext }) => {
  const { brandName } = serviceContext;

  const { atiAnalytics: atiData = {} } = pageMetadata ?? {};

  const isPGL = pageMetadata?.type === PHOTO_GALLERY_PAGE;
  const isSTY = pageMetadata?.type === STORY_PAGE;
  const isCSP = pageMetadata?.type === CORRESPONDENT_STORY_PAGE;
  const isCPS = isPGL || isSTY || isCSP;

  const enrichedData = {
    ...atiData,
    ...(isCPS && { pageTitle: `${atiData.pageTitle} - ${brandName}` }),
  };

  return enrichedData;
};
