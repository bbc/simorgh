import formatAbsoluteTimestamp from '.';
import '#lib/locales/timestamp/ar';
import '#lib/locales/timestamp/bn';
import '#lib/locales/timestamp/en-gb';
import '#lib/locales/timestamp/fa';
import '#lib/locales/timestamp/gd';
import '#lib/locales/timestamp/ha';
import '#lib/locales/timestamp/hu';
import '#lib/locales/timestamp/ja';
import '#lib/locales/timestamp/ko';
import '#lib/locales/timestamp/ne';
import '#lib/locales/timestamp/pcm';
import '#lib/locales/timestamp/ru';
import '#lib/locales/timestamp/si';
import '#lib/locales/timestamp/sr';
import '#lib/locales/timestamp/uk';
import '#lib/locales/timestamp/ur';
import '#lib/locales/timestamp/uz';
import '#lib/locales/timestamp/vi';
import '#lib/locales/timestamp/zh-cn';
import '#lib/locales/timestamp/zh-tw';

const timestamp = new Date('2026-04-03T14:07:00Z').getTime();

describe('formatAbsoluteTimestamp', () => {
  it.each`
    locale     | timezone               | format                    | expected
    ${'en-gb'} | ${'Europe/London'}     | ${'LL, LT z'}             | ${'3 April 2026, 15:07 BST'}
    ${'ar'}    | ${'GMT'}               | ${'D MMMM YYYY, HH:mm z'} | ${'3 أبريل/ نيسان 2026، 14:07 GMT'}
    ${'bn'}    | ${'Asia/Dhaka'}        | ${'D MMMM YYYY, HH:mm z'} | ${'৩ এপ্রিল ২০২৬, ২০:০৭ +০৬'}
    ${'ru'}    | ${'GMT'}               | ${'D MMMM YYYY'}          | ${'3 апреля 2026'}
    ${'pcm'}   | ${'Africa/Lagos'}      | ${'LL'}                   | ${'3rd April 2026'}
    ${'zh-cn'} | ${'GMT'}               | ${'LLL'}                  | ${'2026年4月3日下午2点07分'}
    ${'ko'}    | ${'Asia/Seoul'}        | ${'LLL'}                  | ${'2026년 4월 3일 오후 11:07'}
    ${'vi'}    | ${'Asia/Ho_Chi_Minh'}  | ${'LL'}                   | ${'3 tháng 4 năm 2026'}
    ${'ha'}    | ${'GMT'}               | ${'D MMMM YYYY'}          | ${'3 Aprilu 2026'}
    ${'gd'}    | ${'Europe/London'}     | ${'D MMMM YYYY'}          | ${'3 An Giblean 2026'}
    ${'uk'}    | ${'GMT'}               | ${'D MMMM YYYY'}          | ${'3 квітня 2026'}
    ${'sr'}    | ${'GMT'}               | ${'D MMMM YYYY'}          | ${'3 april 2026'}
    ${'uz'}    | ${'Asia/Tashkent'}     | ${'D MMMM YYYY'}          | ${'3 апрел 2026'}
    ${'fa'}    | ${'GMT'}               | ${'D MMMM YYYY, HH:mm'}   | ${'۳ آوریل ۲۰۲۶، ۱۴:۰۷'}
    ${'ur'}    | ${'Asia/Karachi'}      | ${'D MMMM YYYY, HH:mm z'} | ${'3 اپريل 2026، 19:07 PKT'}
    ${'ne'}    | ${'Asia/Kathmandu'}    | ${'D MMMM YYYY, HH:mm z'} | ${'३ एप्रिल २०२६, १९:५२ +०५४५'}
    ${'en-gb'} | ${'Europe/Bucharest'}  | ${'D MMMM YYYY, HH:mm z'} | ${'3 April 2026, 17:07 EEST'}
    ${'zh-cn'} | ${'America/Sao_Paulo'} | ${'LLL'}                  | ${'2026年4月3日上午11点07分'}
    ${'zh-tw'} | ${'Asia/Tokyo'}        | ${'LLL'}                  | ${'2026年4月3日晚上11時07分'}
    ${'hu'}    | ${'Europe/Budapest'}   | ${'LLL'}                  | ${'2026. április 3. 16:07'}
    ${'ja'}    | ${'Asia/Tokyo'}        | ${'LLL'}                  | ${'2026年4月3日 23:07'}
    ${'si'}    | ${'GMT'}               | ${'LL'}                   | ${'2026 අප්‍රේල් 3'}
  `(
    'formats $format for $locale as "$expected"',
    ({ locale, timezone, format, expected }) => {
      expect(
        formatAbsoluteTimestamp({ timestamp, format, locale, timezone }),
      ).toBe(expected);
    },
  );
});
