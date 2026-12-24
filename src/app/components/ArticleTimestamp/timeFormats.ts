// 2019-03-22
export const formatDateNumeric = 'YYYY-MM-DD';

const longDatetimeLocales = ['fa-af', 'hu', 'ja', 'ko', 'zh-cn', 'zh-tw'];

// 22 March 2019
export const formatDate = (datetimeLocale: string): string =>
  longDatetimeLocales.includes(datetimeLocale) ? 'LL' : 'D MMMM YYYY';

// 22 March 2019, 17:05 BST
export const formatDateAndTime = (datetimeLocale: string): string =>
  longDatetimeLocales.includes(datetimeLocale) ? 'LLL' : 'D MMMM YYYY, HH:mm z';
