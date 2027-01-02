import formatAbsoluteTimestamp from '#lib/utilities/timestamp/formatAbsoluteTimestamp';
import '#lib/locales/timestamp/pcm';
import getDayAndMonthFormat from '.';

describe('getDayAndMonthFormat', () => {
  it('returns the ordinal day token for locales whose LL format uses one', () => {
    expect(getDayAndMonthFormat('pcm')).toBe('Do MMMM');
  });

  it('returns a plain day token for locales whose LL format does not use one', () => {
    expect(getDayAndMonthFormat('en-gb')).toBe('D MMMM');
  });

  it('renders the ordinal suffix for pcm', () => {
    expect(
      formatAbsoluteTimestamp({
        timestamp: Date.UTC(2026, 2, 25),
        format: getDayAndMonthFormat('pcm'),
        locale: 'pcm',
        timezone: 'GMT',
      }),
    ).toBe('25th March');
  });
});
