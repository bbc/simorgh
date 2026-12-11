import { getMimeType } from '#app/utilities/imageSrcSets';
import makeRelativeUrlPath from '#lib/utilities/makeRelativeUrlPath';

const getSrcFromSize = (url, size) => {
  const src = url.replace('$recipe', `${size}x${size}`);
  return `${src} ${size}w`;
};

const getSrcSet = (url, sizes) =>
  sizes.map(size => getSrcFromSize(url, size)).join(',');

const getPromo = podcastPromo => {
  if (!podcastPromo) {
    return {};
  }

  const podcastPromoTitle = podcastPromo?.title;
  const podcastBrandTitle = podcastPromo?.brandTitle;
  const description = podcastPromo?.brandDescription;
  const img = podcastPromo?.image?.src;
  const alt = podcastPromo?.image?.alt;
  const url = makeRelativeUrlPath(podcastPromo?.linkLabel?.href);
  const label = podcastPromo?.linkLabel?.text;

  const showPromo = [
    podcastBrandTitle,
    podcastPromoTitle,
    description,
    img,
    alt,
    url,
    label,
  ].every(Boolean);

  const eventTrackingData = {
    componentName: 'promo-podcast',
  };

  const imgReplacedRecipe = img.replace('$recipe', '512x512');
  const imgSrc = imgReplacedRecipe.endsWith('.webp')
    ? imgReplacedRecipe
    : `${imgReplacedRecipe}.webp`;
  const srcset = getSrcSet(img, [128, 240, 480]);
  const primaryMimeType = getMimeType(srcset);
  const sizes = '(min-width: 1008px) 228px, 30vw';

  return {
    podcastPromoTitle,
    podcastBrandTitle,
    description,
    imgSrc,
    srcset,
    primaryMimeType,
    sizes,
    alt,
    url,
    label,
    showPromo,
    eventTrackingData,
  };
};

export default getPromo;
