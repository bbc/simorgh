import {
  render,
  screen,
} from '#app/components/react-testing-library-with-providers';
import OnDemandFooterTimestamp from '.';

describe('OnDemandFooterTimestamp', () => {
  it.each([
    ['afrique', '18 octobre 2020', '2020-10-18'],
    ['hindi', '19 अक्टूबर 2020', '2020-10-19'],
    ['pashto', '۱۸ اکتوبر ۲۰۲۰', '۲۰۲۰-۱۰-۱۸'],
  ] as const)(
    'renders the service date and dateTime for %s',
    (service, text, dateTime) => {
      render(<OnDemandFooterTimestamp releaseDateTimeStamp={1603054800000} />, {
        service,
      });

      const timestamp = screen.getByText(text);
      expect(timestamp.tagName).toBe('TIME');
      expect(timestamp).toHaveAttribute('datetime', dateTime);
    },
  );

  it('accepts ISO timestamp strings', () => {
    render(
      <OnDemandFooterTimestamp releaseDateTimeStamp="2024-11-21T00:00:00.000Z" />,
      { service: 'pashto' },
    );

    expect(screen.getByText('۲۱ نومبر ۲۰۲۴')).toHaveAttribute(
      'datetime',
      '۲۰۲۴-۱۱-۲۱',
    );
  });
});
