import type { CSSProperties } from 'react';

const IMAGE_RECIPE = '1280xn';
const IMAGE_BACKGROUND_LAYOUT = 'center top / cover no-repeat fixed';
const FALLBACK_BACKGROUND =
  'linear-gradient(200deg, #A20219 0%, #180109 54%, #180109 90%)';

type PageBackgroundStyle = CSSProperties & {
  '--ugc-page-background': string;
  '--ugc-page-background-webkit-image-set'?: string;
  '--ugc-page-background-image-set'?: string;
};

const getPageBackgroundStyle = (
  pageBackgroundTemplateUrl?: string,
): PageBackgroundStyle => {
  if (!pageBackgroundTemplateUrl) {
    return { '--ugc-page-background': FALLBACK_BACKGROUND };
  }

  const baseUrl = pageBackgroundTemplateUrl.replace('$recipe', IMAGE_RECIPE);
  const imageSet = `url(${baseUrl}.webp) type('image/webp'), url(${baseUrl}) type('image/png')`;

  return {
    '--ugc-page-background': `url(${baseUrl}) ${IMAGE_BACKGROUND_LAYOUT}`,
    '--ugc-page-background-webkit-image-set': `-webkit-image-set(${imageSet}) ${IMAGE_BACKGROUND_LAYOUT}`,
    '--ugc-page-background-image-set': `image-set(${imageSet}) ${IMAGE_BACKGROUND_LAYOUT}`,
  };
};

export default getPageBackgroundStyle;
