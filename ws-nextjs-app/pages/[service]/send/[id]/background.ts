const IMAGE_RECIPE = '1280xn';
export const fallbackBackground =
  'linear-gradient(200deg, #A20219 0%, #180109 54%, #180109 90%)';

export const buildImageBackground = (pageBackgroundTemplateUrl: string) => {
  const baseUrl = pageBackgroundTemplateUrl.replace('$recipe', IMAGE_RECIPE);
  const imageSet = `url(${baseUrl}.webp) type('image/webp'), url(${baseUrl}) type('image/png')`;

  return {
    fallback: `url(${baseUrl}) center top / cover no-repeat`,
    imageSet,
  };
};
