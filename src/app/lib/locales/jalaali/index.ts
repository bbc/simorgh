import jalaaliJs from 'jalaali-js';
import type { Moment } from 'moment';
import { EasternArabic, makeNumeralTranslator } from '#lib/locales/numerals';
import { months as pashtoMonths } from '#lib/locales/moment/ps';

const jalaaliMonths = {
  fa: [
    'فروردین',
    'اردیبهشت',
    'خرداد',
    'تیر',
    'مرداد',
    'شهریور',
    'مهر',
    'آبان',
    'آذر',
    'دی',
    'بهمن',
    'اسفند',
  ],
  ps: pashtoMonths,
};

const translateEasternNumerals = makeNumeralTranslator(EasternArabic);

const isSupportedMoment = (value: unknown): value is Moment => {
  const moment = value as Moment | null | undefined;
  if (
    moment &&
    typeof moment.locale === 'function' &&
    moment.isValid() &&
    `${moment.locale()}` in jalaaliMonths
  ) {
    return true;
  }
  return false;
};

const jalaali = {
  formatDate: (gregorianMoment: unknown): string | null => {
    if (isSupportedMoment(gregorianMoment)) {
      const jalaaliDate = jalaaliJs.toJalaali(
        gregorianMoment.year(),
        gregorianMoment.month() + 1,
        gregorianMoment.date(),
      );
      const localeJalaaliMonths =
        jalaaliMonths[gregorianMoment.locale() as keyof typeof jalaaliMonths];

      const jalaaliDay = translateEasternNumerals(jalaaliDate.jd.toString());
      const jalaaliMonth = localeJalaaliMonths[jalaaliDate.jm - 1];
      const jalaaliYear = translateEasternNumerals(jalaaliDate.jy.toString());

      return `${jalaaliDay} ${jalaaliMonth} ${jalaaliYear}`;
    }
    return null;
  },
};

export default jalaali;
