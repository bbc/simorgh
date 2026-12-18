import moment from 'moment-timezone';
import { Temporal } from 'temporal-polyfill';
import '#app/lib/locales/timestamp/pcm';
import getDayAndMonthFormat from '../getDayAndMonthFormat';
import { formatUnixTimestamp, isTimestampInCurrentYear } from '.';
import toEpochMilliseconds from './parseAbsoluteTimestamp';

jest.mock('moment-timezone', () => {
  const actualMoment = jest.requireActual('moment-timezone');
  return Object.assign(
    jest.fn((...args) => actualMoment(...args)),
    actualMoment,
  );
});

describe('absolute timestamp formatting', () => {
  beforeEach(() => {
    moment.mockClear();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it.each([
    [1539969006000, '2018-10-19 17:10:06'],
    ['2018-10-19T17:10:06Z', '2018-10-19 17:10:06'],
    ['2018-10-19T22:40:06+05:30', '2018-10-19 17:10:06'],
  ])('formats %p without invoking Moment', (timestamp, expected) => {
    expect(
      formatUnixTimestamp({
        timestamp,
        format: 'YYYY-MM-DD HH:mm:ss',
        locale: 'en-gb',
        timezone: 'GMT',
      }),
    ).toBe(expected);
    expect(moment).not.toHaveBeenCalled();
  });

  it.each(['2026-01-01', '2026-01-01T00:00:00'])(
    'interprets offset-free %s in the host timezone',
    timestamp => {
      jest.spyOn(Temporal.Now, 'timeZoneId').mockReturnValue('Asia/Tokyo');

      expect(
        formatUnixTimestamp({
          timestamp,
          format: 'YYYY-MM-DD HH:mm:ss',
          locale: 'en-gb',
          timezone: 'Europe/London',
        }),
      ).toBe('2025-12-31 15:00:00');
      expect(moment).not.toHaveBeenCalled();
    },
  );

  it.each([
    ['2026', '2026-01-01 00:00:00'],
    ['2026-02', '2026-02-01 00:00:00'],
    ['202602', '2026-02-01 00:00:00'],
    ['2024-366', '2024-12-31 00:00:00'],
    ['2024366', '2024-12-31 00:00:00'],
    ['2026-365T23:59:30+01:00', '2026-12-31 22:59:30'],
    ['2026-W01', '2025-12-29 00:00:00'],
    ['2026W011', '2025-12-29 00:00:00'],
    ['2026-W01-1T12:30Z', '2025-12-29 12:30:00'],
    ['2026-01-01T24:00Z', '2026-01-02 00:00:00'],
    ['2026-01-01T12:30:45,123456789123Z', '2026-01-01 12:30:45'],
  ])('preserves ISO input %s', (timestamp, expected) => {
    jest.spyOn(Temporal.Now, 'timeZoneId').mockReturnValue('UTC');

    expect(
      formatUnixTimestamp({
        timestamp,
        format: 'YYYY-MM-DD HH:mm:ss',
        locale: 'en-gb',
        timezone: 'GMT',
      }),
    ).toBe(expected);
    expect(moment).not.toHaveBeenCalled();
  });

  it('uses the host timezone rules for a daylight-saving transition', () => {
    jest.spyOn(Temporal.Now, 'timeZoneId').mockReturnValue('America/New_York');

    expect(
      formatUnixTimestamp({
        timestamp: '2026-03-08T02:30:00',
        format: 'YYYY-MM-DD HH:mm:ss',
        locale: 'en-gb',
        timezone: 'GMT',
      }),
    ).toBe('2026-03-08 07:30:00');
    expect(moment).not.toHaveBeenCalled();
  });

  it('preserves Moment millisecond precision for fractional inputs', () => {
    expect(toEpochMilliseconds('1969-12-31T23:59:59.9998Z')).toBe(-1);
    expect(toEpochMilliseconds(-123.9)).toBe(-123);
    expect(moment).not.toHaveBeenCalled();
  });

  it('uses the same host-local date for the year check and formatting', () => {
    jest.spyOn(Temporal.Now, 'timeZoneId').mockReturnValue('Asia/Tokyo');
    jest
      .spyOn(Temporal.Now, 'instant')
      .mockReturnValue(Temporal.Instant.from('2026-01-02T12:00:00Z'));
    moment.tz.setDefault('America/Los_Angeles');

    try {
      expect(
        isTimestampInCurrentYear({
          timestamp: '2026-01-01',
          timezone: 'Europe/London',
        }),
      ).toBe(false);
      expect(moment).not.toHaveBeenCalled();
    } finally {
      moment.tz.setDefault();
    }
  });

  it('chooses the Pidgin day format without looking up Moment locale data', () => {
    const localeData = jest.spyOn(moment, 'localeData');

    expect(getDayAndMonthFormat('pcm')).toBe('Do MMMM');
    expect(localeData).not.toHaveBeenCalled();
  });

  it.each([
    '2026-366',
    '2021-W53-1',
    '2026-01T12:00Z',
    '2026-01-01T24:00:00.001Z',
    '2026-01-01T1230Z',
    '20260101T12:30Z',
    '2026-W011',
    '2026W01-1',
  ])('rejects invalid ISO input %s', timestamp => {
    expect(() =>
      formatUnixTimestamp({
        timestamp,
        format: 'YYYY-MM-DD',
        timezone: 'GMT',
      }),
    ).toThrow(RangeError);
    expect(moment).not.toHaveBeenCalled();
  });

  it('rejects invalid offset-bearing timestamps', () => {
    expect(() =>
      formatUnixTimestamp({
        timestamp: '2026-01-01T00:00:00+26:00',
        format: 'YYYY-MM-DD',
        timezone: 'GMT',
      }),
    ).toThrow(RangeError);
    expect(moment).not.toHaveBeenCalled();
  });

  it('continues using Moment for relative timestamps', () => {
    jest.spyOn(Date, 'now').mockReturnValue(1704110400000);

    expect(
      formatUnixTimestamp({
        timestamp: 1704110340000,
        locale: 'en-gb',
        timezone: 'Europe/London',
        isRelative: true,
      }),
    ).toBe('a minute ago');
    expect(moment).toHaveBeenCalled();
  });
});
