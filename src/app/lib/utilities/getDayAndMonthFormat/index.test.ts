import '#lib/locales/timestamp/pcm';
import { formatUnixTimestamp } from '#app/lib/utilities/timestamp';
import getDayAndMonthFormat from '.';

describe('getDayAndMonthFormat', () => {
  it('returns the registered ordinal day format for Pidgin', () => {
    expect(getDayAndMonthFormat('pcm')).toBe('Do MMMM');
    expect(getDayAndMonthFormat('pcm-NG')).toBe('Do MMMM');
  });

  it('returns a plain day format when no override is registered', () => {
    expect(getDayAndMonthFormat('en-gb')).toBe('D MMMM');
  });

  it('renders the ordinal suffix for pcm', () => {
    expect(
      formatUnixTimestamp({
        timestamp: '2026-03-25T00:00:00Z',
        locale: 'pcm',
        timezone: 'GMT',
        format: getDayAndMonthFormat('pcm'),
      }),
    ).toBe('25th March');
  });
});
