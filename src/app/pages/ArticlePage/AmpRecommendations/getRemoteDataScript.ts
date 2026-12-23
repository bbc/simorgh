import { getEnvConfig } from '#app/lib/utilities/getEnvConfig';

export const serialize = (value: unknown) =>
  JSON.stringify(value).replace(/</g, '\\u003c');

export const getEndpoint = ({
  onwardJourney,
  service,
  variant,
  articleId,
}: {
  onwardJourney: 'mostRead' | 'latestMedia';
  service: string;
  variant?: string | null;
  articleId?: string;
}) => {
  const url = new URL(`${getEnvConfig().WEB_CDN_URL}/fd/simorgh-bff`);
  url.searchParams.set('onwardJourney', onwardJourney);
  url.searchParams.set('service', service);
  if (variant) url.searchParams.set('variant', variant);
  if (articleId) url.searchParams.set('id', articleId.split(':').pop() ?? '');
  return url.toString();
};

export const commonScript = `
  const getId = value => String(value || '').split('?')[0].split(':').pop()
    .split('/').filter(part => part && part !== 'amp').pop();
  const safeUrl = (value, relative = false) => {
    if (typeof value !== 'string' || /[\\\\\\s]/.test(value)) return '';
    if (relative && /^\\/(?!\\/)/.test(value)) return value;
    try {
      const url = new URL(value);
      return url.protocol === 'https:' && !url.username && !url.password ? value : '';
    } catch { return ''; }
  };
`;

const getRemoteDataScript = ({
  endpoint,
  articleId,
}: {
  endpoint: string;
  articleId: string;
}) => `
  ${commonScript}
  const imageBase = ${serialize(
    getEnvConfig().SIMORGH_ICHEF_BASE_URL || 'https://ichef.bbci.co.uk',
  )};
  const getImage = item => {
    const blocks = item.images?.defaultPromoImage?.blocks || [];
    const raw = blocks.find(block => block.type === 'rawImage')?.model;
    const alt = blocks.find(block => block.type === 'altText')?.model
      ?.blocks?.[0]?.model?.blocks?.[0]?.model?.text;
    const image = item.indexImage || raw;
    if (!image) return null;
    const parts = (image.path || '').split('/').filter(Boolean);
    const origin = image.originCode || parts[0];
    const locator = image.locator || parts.slice(1).join('/');
    const altText = image.altText ?? alt ?? '';
    if (!origin || !locator) return null;
    const src = safeUrl(imageBase + '/ace/ws/240/' + origin + '/' + locator);
    if (!src) return null;
    return {
      src,
      width: Number(image.width) > 0 ? Number(image.width) : 240,
      height: Number(image.height) > 0 ? Number(image.height) : 135,
      alt: altText === item.title ? '' : altText,
      copyright: image.copyrightHolder || ''
    };
  };
  const getRemoteData = async () => {
    const empty = { items: { items: [], hasItems: false } };
    try {
      const response = await fetch(${serialize(endpoint)});
      if (!response.ok) return empty;
      const { data } = await response.json();
      if (!Array.isArray(data?.items)) return empty;
      const items = data.items.filter(item => item && typeof item.title === 'string'
        && item.title && safeUrl(item.href, true)
        && getId(item.id) !== getId(${serialize(articleId)})
        && getId(item.href) !== getId(${serialize(articleId)}))
        .slice(0, 4)
        .map(item => ({ title: item.title, href: item.href, image: getImage(item) }));
      return { items: { items, hasItems: items.length > 0 } };
    } catch { return empty; }
  };
  exportFunction('getRemoteData', getRemoteData);
`;

export default getRemoteDataScript;
