import moment from 'moment-timezone';
import services from '#utilities/serviceConfigs';
import getDayAndMonthFormat from '#lib/utilities/getDayAndMonthFormat';
import { ServiceConfig } from '#app/models/types/serviceConfig';
import expectedFormats from './expectedFormats.json';
import {
  format,
  formatTimestamp,
  timestampsFixtures,
  Fixture,
} from './testUtils';

type ExpectedFormats = Record<string, Record<string, Record<Fixture, string>>>;

const allServiceConfigs = services as Record<
  string,
  Record<string, ServiceConfig>
>;

describe('Timestamp Formats', () => {
  Object.entries(allServiceConfigs).forEach(([service, variants]) => {
    describe(`for ${service}`, () => {
      Object.entries(variants).forEach(([variant, config]) => {
        describe(`${variant}`, () => {
          const {
            datetimeLocale,
            serviceDatetimeLocale,
            datetimeMonthDayFormat,
            timezone,
            altCalendar,
          } = config;

          it('should omit only the year from the full date', () => {
            const locale = serviceDatetimeLocale || datetimeLocale;
            const date = moment
              .tz('2026-11-03T12:00:00Z', timezone)
              .locale(locale);
            const withoutYear = date.format(
              datetimeMonthDayFormat || getDayAndMonthFormat(locale),
            );

            expect(date.format('LL')).toContain(withoutYear);
            expect(withoutYear).not.toContain(date.format('YYYY'));
          });

          (Object.keys(timestampsFixtures) as Fixture[]).forEach(fixture => {
            it(`should match expected value for ${fixture}`, () => {
              expect(
                format({ datetimeLocale, timezone, fixture, altCalendar }),
              ).toEqual(
                (expectedFormats as ExpectedFormats)[service][variant][fixture],
              );
            });
          });
        });
      });
    });
  });

  describe('Timestamp Edge Cases', () => {
    it('should preserve timezone output around DST start for Europe/London', () => {
      const beforeDSTStart = Date.UTC(2021, 2, 28, 0, 30, 0); // 00:30 GMT
      const afterDSTStart = Date.UTC(2021, 2, 28, 1, 30, 0); // 02:30 BST

      expect(
        formatTimestamp({
          datetimeLocale: allServiceConfigs.news.default.datetimeLocale,
          timezone: allServiceConfigs.news.default.timezone,
          time: beforeDSTStart,
        }),
      ).toEqual('28 March 2021, 00:30 GMT');

      expect(
        formatTimestamp({
          datetimeLocale: allServiceConfigs.news.default.datetimeLocale,
          timezone: allServiceConfigs.news.default.timezone,
          time: afterDSTStart,
        }),
      ).toEqual('28 March 2021, 02:30 BST');
    });

    it('should preserve timezone output around DST end for Europe/London', () => {
      const beforeDSTEnd = Date.UTC(2021, 9, 31, 0, 30, 0); // 01:30 BST
      const afterDSTEnd = Date.UTC(2021, 9, 31, 1, 30, 0); // 01:30 GMT

      expect(
        formatTimestamp({
          datetimeLocale: allServiceConfigs.news.default.datetimeLocale,
          timezone: allServiceConfigs.news.default.timezone,
          time: beforeDSTEnd,
        }),
      ).toEqual('31 October 2021, 01:30 BST');

      expect(
        formatTimestamp({
          datetimeLocale: allServiceConfigs.news.default.datetimeLocale,
          timezone: allServiceConfigs.news.default.timezone,
          time: afterDSTEnd,
        }),
      ).toEqual('31 October 2021, 01:30 GMT');
    });

    it('should preserve half-hour offset output for Asia/Kabul', () => {
      const utcTimestamp = Date.UTC(2021, 5, 15, 12, 0, 0); // 15 June 2021 12:00 UTC

      expect(
        formatTimestamp({
          datetimeLocale: allServiceConfigs.dari.default.datetimeLocale,
          timezone: allServiceConfigs.dari.default.timezone,
          time: utcTimestamp,
        }),
      ).toEqual('۱۵ جون ۲۰۲۱ ۱۶:۳۰');
    });

    it('should preserve timezone output around DST start for Europe/Bucharest', () => {
      const beforeDSTStart = Date.UTC(2021, 2, 28, 0, 30, 0); // 02:30 EET
      const afterDSTStart = Date.UTC(2021, 2, 28, 1, 30, 0); // 04:30 EEST

      expect(
        formatTimestamp({
          datetimeLocale: allServiceConfigs.romania.default.datetimeLocale,
          timezone: allServiceConfigs.romania.default.timezone,
          time: beforeDSTStart,
        }),
      ).toEqual('28 martie 2021, 02:30 EET');

      expect(
        formatTimestamp({
          datetimeLocale: allServiceConfigs.romania.default.datetimeLocale,
          timezone: allServiceConfigs.romania.default.timezone,
          time: afterDSTStart,
        }),
      ).toEqual('28 martie 2021, 04:30 EEST');
    });
  });
});
