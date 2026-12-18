// Mirrors the Moment locale data in src/app/lib/locales/moment where Intl defaults differ

type MonthOverrides = Partial<Record<number, string>>;

const CHINESE_MONTHS = [
  '一月',
  '二月',
  '三月',
  '四月',
  '五月',
  '六月',
  '七月',
  '八月',
  '九月',
  '十月',
  '十一月',
  '十二月',
];

const toMonthOverrides = (months: string[]): MonthOverrides =>
  Object.fromEntries(months.map((month, index) => [index + 1, month]));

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

export const MONTH_OVERRIDES: Record<string, MonthOverrides> = {
  am: toMonthOverrides([
    'ጥር',
    'የካቲት',
    'መጋቢት',
    'ሚያዚያ',
    'ግንቦት',
    'ሰኔ',
    'ሀምሌ',
    'ነሐሴ',
    'መስከረም',
    'ጥቅምት',
    'ህዳር',
    'ታህሳስ',
  ]),
  ar: toMonthOverrides([
    'يناير/ كانون الثاني',
    'فبراير/ شباط',
    'مارس/ آذار',
    'أبريل/ نيسان',
    'مايو/ أيار',
    'يونيو/ حزيران',
    'يوليو/ تموز',
    'أغسطس/ آب',
    'سبتمبر/ أيلول',
    'أكتوبر/ تشرين الأول',
    'نوفمبر/ تشرين الثاني',
    'ديسمبر/ كانون الأول',
  ]),
  az: toMonthOverrides([
    'Yanvar',
    'Fevral',
    'Mart',
    'Aprel',
    'May',
    'Iyun',
    'Iyul',
    'Avqust',
    'Sentyabr',
    'Oktyabr',
    'Noyabr',
    'Dekabr',
  ]),
  bn: { 1: 'জানুয়ারি', 2: 'ফেব্রুয়ারি', 8: 'অগাস্ট' },
  'fa-af': { 8: 'آگست', 11: 'نوامبر', 12: 'دسامبر' },
  gd: toMonthOverrides([
    'Am Faoilleach',
    'An Gearran',
    'Am Màrt',
    'An Giblean',
    'An Cèitean',
    'An t-Ògmhios',
    'An t-Iuchar',
    'An Lùnastal',
    'An t-Sultain',
    'An Dàmhair',
    'An t-Samhain',
    'An Dùbhlachd',
  ]),
  gu: { 8: 'ઓગસ્ટ' },
  ha: { 2: 'Fabrairu', 4: 'Aprilu' },
  ig: { 2: 'Febụwarị', 4: 'Eprel', 6: 'Juun', 10: 'Ọktọba', 11: 'Nọvemba' },
  ja: toMonthOverrides(
    Array.from({ length: 12 }, (_, index) => `${index + 1}月`),
  ),
  my: { 8: 'သြဂုတ်' },
  ne: { 2: 'फेब्रुवरी', 4: 'एप्रिल', 5: 'मई', 8: 'अगष्ट' },
  om: {
    3: 'Bitooteessa',
    4: 'Ebla',
    7: 'Adooleessa',
    9: 'Fuulbaana',
    10: 'Onkololeessa',
    12: 'Muddee',
  },
  pcm: toMonthOverrides([
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ]),
  ps: { 5: 'می', 9: 'سپتمبر', 12: 'ډیسمبر' },
  rw: toMonthOverrides([
    'Ukwa mbere',
    'Ukwa kabiri',
    'Ukwa gatatu',
    'Ukwa kane',
    'Ukwa gatanu',
    'Ukwa gatandatu',
    "Ukw'indwi",
    "Ukw'umunani",
    "Ukw'icenda",
    "Ukw'icumi",
    "Ukw'icumi na rimwe",
    "Ukw'icumi na kabiri",
  ]),
  so: {
    1: 'Jannaayo',
    5: 'Maajo',
    6: 'Juunyo',
    8: 'Agoosto',
    11: 'Nofembar',
    12: 'Disembar',
  },
  sw: { 12: 'Disemba' },
  ta: { 9: 'செப்டெம்பர்', 10: 'அக்டோபர்' },
  ti: { 5: 'ጉንቦት' },
  ur: { 3: 'مار چ', 4: 'اپريل', 5: 'مئ' },
  'uz-latn': toMonthOverrides([
    'Yanvar',
    'Fevral',
    'Mart',
    'Aprel',
    'May',
    'Iyun',
    'Iyul',
    'Avgust',
    'Sentabr',
    'Oktabr',
    'Noyabr',
    'Dekabr',
  ]),
  yo: toMonthOverrides([
    'Sẹ́rẹ́',
    'Èrèlè',
    'Ẹrẹ̀nà',
    'Ìgbé',
    'Èbibi',
    'Òkùdu',
    'Agẹmo',
    'Ògún',
    'Owewe',
    'Ọ̀wàrà',
    'Bélú',
    'Ọ̀pẹ̀̀',
  ]),
  'zh-cn': toMonthOverrides(CHINESE_MONTHS),
  'zh-tw': toMonthOverrides(CHINESE_MONTHS),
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
