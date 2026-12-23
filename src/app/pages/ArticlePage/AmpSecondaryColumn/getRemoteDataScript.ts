import type getDateConfig from './dateConfig';

type ScriptOptions = {
  endpoint: string;
  dateConfig: ReturnType<typeof getDateConfig>;
  imageBaseUrl: string;
};

const getRemoteDataScript = (options: ScriptOptions) =>
  `
const config = ${JSON.stringify(options).replace(/</g, '\\u003c')};

const dateParts = (date, timezone, calendar = 'gregory') => {
  const formatter = new Intl.DateTimeFormat('en-GB-u-ca-' + calendar + '-nu-latn', {
    year: 'numeric', month: 'numeric', day: 'numeric', timeZone: timezone,
  });
  return Object.fromEntries(formatter.formatToParts(date).map(part => [part.type, part.value]));
};
const localiseDigits = value => String(value).replace(/[0-9]/g, digit => config.dateConfig.digits[Number(digit)]);
const formatTimestamp = timestamp => {
  const date = new Date(timestamp);
  if (!Number.isFinite(date.getTime())) return {};
  const settings = config.dateConfig;
  const parts = dateParts(date, settings.timezone);
  const today = dateParts(new Date(), settings.timezone);
  const datetime = [parts.year, parts.month.padStart(2, '0'), parts.day.padStart(2, '0')].join('-');
  const difference = Date.now() - date.getTime();
  const minutes = Math.max(1, Math.floor(Math.abs(difference) / 60000));
  if (difference <= 36000000) {
    const future = difference < 0;
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(minutes / 1440);
    const months = Math.floor(minutes / 1440 * 4800 / 146097);
    const years = Math.floor(months / 12);
    const count = minutes < 60 ? minutes : hours < 24 ? hours :
      days < 30 ? days : months < 12 ? Math.max(1, months) : Math.max(1, years);
    const table = minutes < 60 ? (future ? settings.futureMinutes : settings.relativeMinutes) :
      hours < 24 ? (future ? settings.futureHours : settings.relativeHours) :
      days < 30 ? settings.futureDays : months < 12 ? settings.futureMonths : settings.futureYears;
    const lookup = count > 200 ? 100 + count % 100 : count;
    const text = table.templates[table.indices.charCodeAt(lookup - 1) - 65].replace('{number}', localiseDigits(count));
    return { date: text, datetime };
  }
  const hasAlternative = settings.altMonths.length > 0;
  const short = settings.omitCurrentYear && !hasAlternative && parts.year === today.year;
  const format = short ? settings.shortFormat : settings.fullFormat;
  const months = short && settings.shortMonths.length ? settings.shortMonths : settings.fullMonths;
  const day = Number(parts.day);
  const month = Number(parts.month);
  const replacements = {
    YYYY: localiseDigits(parts.year),
    MMMM: months[month - 1],
    MM: localiseDigits(parts.month.padStart(2, '0')),
    M: localiseDigits(month),
    DD: localiseDigits(parts.day.padStart(2, '0')),
    D: localiseDigits(day),
    Do: settings.ordinals[day - 1],
  };
  let text = format.replace(/(\\[[^\\]]*\\])|YYYY|MMMM|MM|M|DD|Do|D/g, token =>
    token.startsWith('[') ? token.slice(1, -1) : replacements[token]);
  if (hasAlternative) {
    const alt = dateParts(date, settings.altTimezone || 'UTC', 'persian');
    const digits = '۰۱۲۳۴۵۶۷۸۹';
    const translate = value => String(value).replace(/[0-9]/g, digit => digits[Number(digit)]);
    text = translate(Number(alt.day)) + ' ' + settings.altMonths[Number(alt.month) - 1] + ' ' + translate(Number(alt.year)) + ' - ' + text;
  }
  return { date: text, datetime };
};

const normalise = item => {
  if (!item || !['optimo', 'cps', 'link', 'tipo-live'].includes(item.type)) return null;
  const headline = item.type === 'tipo-live' ? item.headline :
    item.headlines?.overtyped || item.headlines?.headline ||
    item.headlines?.promoHeadline?.blocks?.[0]?.model?.blocks?.[0]?.model?.text || item.name;
  const href = item.type === 'tipo-live' ? item.destinationUrl :
    item.locators?.assetUri || item.uri || item.locators?.canonicalUrl;
  if (typeof headline !== 'string' || !headline.trim() || typeof href !== 'string') return null;
  try {
    const parsed = new URL(href, 'https://www.bbc.com');
    if (!['https:', 'http:'].includes(parsed.protocol)) return null;
  } catch { return null; }

  const imageBlocks = item.images?.defaultPromoImage?.blocks;
  const blocks = Array.isArray(imageBlocks) ? imageBlocks : [];
  const raw = blocks.find(block => block.type === 'rawImage')?.model;
  const alt = blocks.find(block => block.type === 'altText')?.model?.blocks?.[0]?.model?.blocks?.[0]?.model?.text;
  const path = item.indexImage?.path;
  const imagePath = raw?.originCode && raw?.locator ? raw.originCode + '/' + raw.locator :
    typeof path === 'string' ? path.replace(/^\\/+/, '') :
    'cpsprodpb/36D1/production/_127933041__63970643_bbc-news-world-service-logo-nc.png';
  const width = Number(raw?.width || item.indexImage?.width) || 400;
  const height = Number(raw?.height || item.indexImage?.height) || 225;
  const imageAtWidth = resolution => {
    if (['mpv', 'pips'].includes(raw?.originCode) && typeof raw?.locator === 'string') {
      try {
        const source = new URL(raw.locator.startsWith('http') ? raw.locator : 'https://' + raw.locator);
        if (source.protocol !== 'https:' || !source.hostname.endsWith('.bbci.co.uk')) return '';
        const segments = source.pathname.split('/');
        if (segments.length < 5) return '';
        segments[3] = segments[1] === 'ace' ? String(resolution) : resolution + 'xn';
        source.pathname = segments.join('/') + (source.pathname.endsWith('.webp') ? '' : '.webp');
        return source.toString();
      } catch { return ''; }
    }
    return config.imageBaseUrl + '/ace/ws/' + resolution + '/' + imagePath +
      (/\\.(jpg|png|gif)$/.test(imagePath) ? '.webp' : '');
  };
  const image = imageAtWidth(400) || config.imageBaseUrl + '/ace/ws/400/cpsprodpb/36D1/production/_127933041__63970643_bbc-news-world-service-logo-nc.png.webp';
  const sourceWidth = Math.min(400, width);
  const imageSrcSet = (imageAtWidth(sourceWidth) || image) + ' ' + sourceWidth + 'w';
  let date = {};
  if (item.timestamp) try { date = formatTimestamp(item.timestamp); } catch { date = {}; }
  const mediaType = item.media?.format;
  const duration = item.media?.duration;
  const isoDuration = typeof duration === 'string' && duration.match(/^PT(?:(\\d+)H)?(?:(\\d+)M)?(?:(\\d+(?:\\.\\d+)?)S)?$/);
  const seconds = typeof duration === 'number' ? duration :
    typeof duration === 'string' && /^\\d+$/.test(duration) ? Number(duration) :
    isoDuration ? Number(isoDuration[1] || 0) * 3600 + Number(isoDuration[2] || 0) * 60 + Number(isoDuration[3] || 0) : 0;
  const durationText = seconds > 0 ? (seconds >= 3600 ? Math.floor(seconds / 3600) + ',' : '') +
    String(Math.floor(seconds / 60) % 60).padStart(seconds >= 3600 ? 2 : 1, '0') + ',' +
    String(Math.floor(seconds % 60)).padStart(2, '0') : '';
  const isLive = item.type === 'tipo-live' ? !!item.isLive : !item.assetTypeCode && item.cpsType === 'LIV';
  const isPhotoGallery = item.cpsType === 'PGL';
  return {
    headline, href, image, imageSrcSet, imageWidth: width, imageHeight: height,
    alt: alt || item.indexImage?.altText || '', ...date,
    durationText: isPhotoGallery || mediaType ? durationText : '',
    isVideo: mediaType === 'video', isAudio: mediaType === 'audio',
    hasVideoLabel: !isPhotoGallery && mediaType === 'video',
    hasAudioLabel: !isPhotoGallery && mediaType === 'audio',
    isPhotoGallery, isLive,
  };
};

const getRemoteData = async () => {
  try {
    const response = await fetch(config.endpoint);
    if (!response.ok) return { items: [] };
    const { data } = await response.json();
    const safelyNormalise = item => {
      try { return normalise(item); } catch { return null; }
    };
    const topStories = (Array.isArray(data?.topStories) ? data.topStories : []).map(safelyNormalise).filter(Boolean);
    const features = (Array.isArray(data?.features) ? data.features : []).map(safelyNormalise).filter(Boolean);
    return { items: topStories.length || features.length ? [{
      topStories, features, hasTopStories: topStories.length > 0, hasFeatures: features.length > 0
    }] : [] };
  } catch {
    return { items: [] };
  }
};
exportFunction('getRemoteData', getRemoteData);
`.replace(/^[ \t]+/gm, '');

export default getRemoteDataScript;
