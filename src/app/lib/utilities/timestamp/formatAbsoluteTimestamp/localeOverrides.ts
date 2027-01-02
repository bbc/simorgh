// Mirrors the Moment locale data in src/app/lib/locales/moment where Intl defaults differ

export const INTL_LOCALE_ALIASES: Record<string, string> = {
  sr: 'sr-Latn',
  uz: 'uz-Cyrl',
};

export const ARABIC_COMMA_LOCALES = ['ar', 'fa', 'fa-af', 'ps', 'ur'];

export const LONG_DATE_FORMATS: Record<string, string> = {
  hu: 'YYYY. MMMM D.',
  ja: 'YYYY年M月D日',
  ko: 'YYYY년 MMMM D일',
  pcm: 'Do MMMM YYYY',
  si: 'YYYY MMMM D',
  vi: 'D MMMM [năm] YYYY',
  'zh-cn': 'YYYY年M月D日',
  'zh-tw': 'YYYY年M月D日',
};

export const LONG_DATE_TIME_FORMATS: Record<string, string> = {
  'fa-af': 'D MMMM YYYY HH:mm',
  hu: 'YYYY. MMMM D. H:mm',
  ja: 'YYYY年M月D日 HH:mm',
  ko: 'YYYY년 MMMM D일 A h:mm',
  'zh-cn': 'YYYY年M月D日Ah点mm分',
  'zh-tw': 'YYYY年M月D日Ah時mm分',
};

const getEnglishOrdinal = (day: number) => {
  const lastTwoDigits = day % 100;
  if (lastTwoDigits >= 11 && lastTwoDigits <= 13) return `${day}th`;
  const suffixes: Record<number, string> = { 1: 'st', 2: 'nd', 3: 'rd' };
  return `${day}${suffixes[day % 10] ?? 'th'}`;
};

export const ORDINALS: Record<string, typeof getEnglishOrdinal> = {
  pcm: getEnglishOrdinal,
};

const getChineseMeridiem = (hour: number, minute: number): string => {
  const time = hour * 100 + minute;
  if (time < 600) return '凌晨';
  if (time < 900) return '早上';
  if (time < 1130) return '上午';
  if (time < 1230) return '中午';
  if (time < 1800) return '下午';
  return '晚上';
};

export const MERIDIEMS: Record<string, typeof getChineseMeridiem> = {
  ko: hour => (hour < 12 ? '오전' : '오후'),
  'zh-cn': getChineseMeridiem,
  'zh-tw': getChineseMeridiem,
};

// Moment uses tz database abbreviations, which Intl cannot produce.
// Zones not listed here use Intl's en-GB label (e.g. GMT/BST, CET/CEST).
export const TIMEZONE_LABELS: Record<string, string> = {
  GMT: 'GMT',
  'Africa/Addis_Ababa': 'EAT',
  'Africa/Lagos': 'WAT',
  'Africa/Mogadishu': 'EAT',
  'Africa/Nairobi': 'EAT',
  'America/Sao_Paulo': '-03',
  'Asia/Baku': '+04',
  'Asia/Bangkok': '+07',
  'Asia/Dhaka': '+06',
  'Asia/Ho_Chi_Minh': '+07',
  'Asia/Istanbul': '+03',
  'Asia/Jakarta': 'WIB',
  'Asia/Kabul': '+0430',
  'Asia/Karachi': 'PKT',
  'Asia/Kathmandu': '+0545',
  'Asia/Kolkata': 'IST',
  'Asia/Seoul': 'KST',
  'Asia/Tokyo': 'JST',
};
