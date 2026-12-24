import { runInNewContext } from 'vm';
import moment from 'moment';
import '#app/lib/locales/moment/pcm';
import '#app/lib/locales/moment/ru';
import '#app/lib/locales/moment/ta';
import 'moment/locale/fa';
import jalaali from '#app/lib/locales/jalaali';
import { formatUnixTimestamp } from '#app/lib/utilities/timestamp';
import getDateFormattingScript from './getDateFormattingScript';

const createFormatter = ({
  locale,
  altCalendar,
}: {
  locale: string;
  altCalendar?: typeof jalaali;
}) =>
  runInNewContext(
    `${getDateFormattingScript({
      locale,
      timezone: 'Europe/London',
      altCalendar,
    })}; formatDate;`,
    { Date, Intl },
  );

describe('AMP latest media dates', () => {
  beforeEach(() => {
    jest.useFakeTimers().setSystemTime(new Date('2026-12-23T12:00:00Z'));
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('uses the service ordinal date format and omits the current year', () => {
    expect(createFormatter({ locale: 'pcm' })('2026-01-02T15:00:00Z')).toEqual({
      iso: '2026-01-02',
      text: '2nd January',
    });
  });

  it('preserves locale-specific inflected month names and literal text', () => {
    const timestamp = '2025-01-02T15:00:00Z';
    expect(createFormatter({ locale: 'ru' })(timestamp).text).toBe(
      formatUnixTimestamp({
        timestamp,
        format: 'LL',
        locale: 'ru',
        timezone: 'Europe/London',
      }),
    );
  });

  it('retains the alternate Persian calendar and localized numerals', () => {
    const timestamp = '2025-02-01T15:00:00Z';
    expect(
      createFormatter({ locale: 'fa', altCalendar: jalaali })(timestamp).text,
    ).toBe(
      `${jalaali.formatDate(moment(timestamp).locale('fa'))} - ${formatUnixTimestamp(
        {
          timestamp,
          format: 'LL',
          locale: 'fa',
          timezone: 'Europe/London',
        },
      )}`,
    );
  });

  it.each([
    '2026-12-23T11:59:30Z',
    '2026-12-23T11:55:00Z',
    '2026-12-23T10:00:00Z',
    '2026-12-23T12:05:00Z',
  ])('preserves localized recent relative timestamps: %s', timestamp => {
    expect(createFormatter({ locale: 'pcm' })(timestamp).text).toBe(
      formatUnixTimestamp({
        timestamp,
        locale: 'pcm',
        timezone: 'Europe/London',
        isRelative: true,
      }),
    );
  });

  it.each(['2026-12-23T11:55:00Z', '2026-12-23T12:05:00Z'])(
    'preserves Tamil relative timestamps: %s',
    timestamp => {
      expect(createFormatter({ locale: 'ta' })(timestamp).text).toBe(
        formatUnixTimestamp({
          timestamp,
          locale: 'ta',
          timezone: 'Europe/London',
          isRelative: true,
        }),
      );
    },
  );

  it('omits invalid timestamps', () => {
    expect(createFormatter({ locale: 'pcm' })('invalid')).toBeNull();
  });
});
