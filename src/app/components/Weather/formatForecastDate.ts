const formatForecastDate = ({
  localDate,
  datetimeLocale = 'en-GB',
  short = false,
}: {
  localDate: string;
  datetimeLocale?: string;
  short?: boolean;
}) =>
  new Date(`${localDate.slice(0, 10)}T00:00:00Z`).toLocaleDateString(
    datetimeLocale,
    {
      weekday: short ? 'short' : 'long',
      day: 'numeric',
      month: short ? 'short' : 'long',
      timeZone: 'UTC',
    },
  );

export default formatForecastDate;
