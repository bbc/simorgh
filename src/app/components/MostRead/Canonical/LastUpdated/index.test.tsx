import '#lib/locales/moment/pcm';
import '#lib/locales/timestamp/pcm';
import moment from 'moment-timezone';
import { Temporal } from 'temporal-polyfill';
import { render, screen } from '../../../react-testing-library-with-providers';
import LastUpdated from '.';

describe('MostReadCanonical - LastUpdated', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('should render LastUpdated correctly', () => {
    jest.setSystemTime(new Date('2026-11-12T12:00:00Z'));

    render(
      <LastUpdated
        timestamp={864691200}
        prefix="Last Updated:"
        locale="en-gb"
        timezone="Europe/London"
      />,
    );

    const time = screen.getByText('Last Updated: 11 January 1970');

    expect(time.tagName).toBe('TIME');
    expect(time).toHaveAttribute('datetime', '1970-01-11');
  });

  it('omits year for dates published this year', () => {
    jest.setSystemTime(new Date('1970-01-12T12:00:00Z'));

    render(
      <LastUpdated
        timestamp={864691200}
        prefix="Last Updated:"
        locale="en-gb"
        timezone="Europe/London"
      />,
    );

    expect(screen.getByText('Last Updated: 11 January')).toBeInTheDocument();
  });

  it('shows the full date when the timezone is missing', () => {
    jest.setSystemTime(new Date('2026-11-12T12:00:00Z'));

    render(
      <LastUpdated
        timestamp="2026-11-03T05:17:09.393Z"
        prefix="Last Updated:"
        locale="en-gb"
      />,
    );

    expect(
      screen.getByText('Last Updated: 3 November 2026'),
    ).toBeInTheDocument();
  });

  it('omits the year using the Temporal polyfill when global Temporal is unavailable', () => {
    jest.setSystemTime(new Date('2026-11-12T12:00:00Z'));
    const originalTemporal = globalThis.Temporal;

    try {
      // @ts-expect-error - simulating an environment without Temporal support
      delete globalThis.Temporal;
      render(
        <LastUpdated
          timestamp="2026-11-03T05:17:09.393Z"
          prefix="Last Updated:"
          locale="en-gb"
          timezone="Europe/London"
        />,
      );

      expect(screen.getByText('Last Updated: 3 November')).toBeInTheDocument();
    } finally {
      globalThis.Temporal = originalTemporal;
    }
  });

  it('does not render an invalid timestamp', () => {
    const { container } = render(
      <LastUpdated
        timestamp="invalid"
        prefix="Last Updated:"
        locale="en-gb"
        timezone="Europe/London"
      />,
    );

    expect(container.querySelector('time')).not.toBeInTheDocument();
  });

  it('uses the rendered date when a date-only timestamp has no timezone', () => {
    jest.setSystemTime(new Date('2026-01-02T12:00:00Z'));
    const timeZoneId = jest
      .spyOn(Temporal.Now, 'timeZoneId')
      .mockReturnValue('Asia/Tokyo');
    moment.tz.setDefault('Asia/Tokyo');

    try {
      render(
        <LastUpdated
          timestamp="2026-01-01"
          prefix="Last Updated:"
          locale="en-gb"
          timezone="Europe/London"
        />,
      );

      expect(
        screen.getByText('Last Updated: 31 December 2025'),
      ).toBeInTheDocument();
    } finally {
      moment.tz.setDefault();
      timeZoneId.mockRestore();
    }
  });

  it('uses locale-specific same-year format for hungarian', () => {
    jest.setSystemTime(new Date('2026-11-12T12:00:00Z'));

    render(
      <LastUpdated
        timestamp="2026-11-03T05:17:09.393Z"
        prefix="Frissítve:"
        locale="hu"
        timezone="Europe/Budapest"
        datetimeMonthDayFormat="MMMM D."
      />,
    );

    expect(screen.getByText('Frissítve: november 3.')).toBeInTheDocument();
  });

  it('preserves the ordinal day suffix for pidgin when the year is omitted', () => {
    jest.setSystemTime(new Date('2026-11-12T12:00:00Z'));

    render(
      <LastUpdated
        timestamp="2026-11-03T05:17:09.393Z"
        prefix="De one we dem update for:"
        locale="pcm"
        timezone="Africa/Lagos"
      />,
    );

    expect(
      screen.getByText('De one we dem update for: 3rd November'),
    ).toBeInTheDocument();
  });
});
