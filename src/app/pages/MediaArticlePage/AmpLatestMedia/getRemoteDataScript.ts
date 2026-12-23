import {
  commonScript,
  serialize,
} from '#app/pages/ArticlePage/AmpRecommendations/getRemoteDataScript';
import { ServiceConfig } from '#app/models/types/serviceConfig';
import getDateFormattingScript from './getDateFormattingScript';

const getRemoteDataScript = ({
  endpoint,
  articleId,
  locale,
  timezone,
  monthDayFormat,
  altCalendar,
  media,
}: {
  endpoint: string;
  articleId: string;
  locale: string;
  timezone: string;
  monthDayFormat?: string;
  altCalendar?: ServiceConfig['altCalendar'];
  media: { audio: string; video: string; duration: string };
}) => `
  ${commonScript}
  const media = ${serialize(media)};
  ${getDateFormattingScript({ locale, timezone, monthDayFormat, altCalendar })}
  const getDuration = value => {
    const iso = typeof value === 'string'
      ? /^PT(?:(\\d+(?:\\.\\d+)?)H)?(?:(\\d+(?:\\.\\d+)?)M)?(?:(\\d+(?:\\.\\d+)?)S)?$/.exec(value)
      : null;
    const seconds = Math.floor(iso
      ? Number(iso[1] || 0) * 3600 + Number(iso[2] || 0) * 60 + Number(iso[3] || 0)
      : Number(value));
    if (!Number.isFinite(seconds) || seconds <= 0) return null;
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor(seconds % 3600 / 60);
    const parts = hours ? [hours, String(minutes).padStart(2, '0')] : [minutes];
    parts.push(String(seconds % 60).padStart(2, '0'));
    return {
      text: parts.join(':'),
      accessible: ', ' + media.duration + ' ' + parts.join(','),
      iso: 'PT' + seconds + 'S'
    };
  };
  const getRemoteData = async () => {
    const empty = { items: { items: [], hasItems: false } };
    try {
      const response = await fetch(${serialize(endpoint)});
      if (!response.ok) return empty;
      const { data } = await response.json();
      const records = Array.isArray(data) ? data
        : data && typeof data === 'object'
          ? Object.keys(data).filter(key => /^\\d+$/.test(key))
            .sort((a, b) => Number(a) - Number(b)).map(key => data[key])
          : [];
      const items = records.filter(item => item && typeof item.title === 'string'
        && item.title && safeUrl(item.link, true)
        && (item.type === 'video' || item.type === 'audio')
        && getId(item.id) !== getId(${serialize(articleId)})
        && getId(item.link) !== getId(${serialize(articleId)}))
        .map(item => {
          const src = safeUrl((item.imageUrl || '').replace('{width}', '240'));
          return {
            title: item.title,
            href: item.link,
            mediaType: item.type === 'audio' ? media.audio : media.video,
            isAudio: item.type === 'audio',
            isVideo: item.type === 'video',
            image: src ? { src, alt: item.imageAlt ?? 'Media image placeholder',
              portrait: Boolean(item.isPortraitImage) } : null,
            duration: getDuration(item.duration),
            timestamp: formatDate(item.firstPublished)
          };
        });
      return { items: { items, hasItems: items.length > 0 } };
    } catch { return empty; }
  };
  exportFunction('getRemoteData', getRemoteData);
`;

export default getRemoteDataScript;
