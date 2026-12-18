import { Temporal } from 'temporal-polyfill';

const parseDate = (input: string, hasTime: boolean): Temporal.PlainDate => {
  const yearMonth = /^(\d{4})(?:-?(\d{2}))?$/.exec(input);
  if (yearMonth) {
    if (hasTime) throw new RangeError(`Unexpected time in ${input}`);
    return new Temporal.PlainDate(
      Number(yearMonth[1]),
      Number(yearMonth[2] || 1),
      1,
    );
  }

  const ordinal = /^(\d{4})-?(\d{3})$/.exec(input);
  if (ordinal) {
    const year = Number(ordinal[1]);
    const day = Number(ordinal[2]);
    const date = new Temporal.PlainDate(year, 1, 1).add({ days: day - 1 });
    if (day < 1 || date.year !== year) {
      throw new RangeError(`Invalid ordinal date: ${input}`);
    }
    return date;
  }

  const weekDate = /^(\d{4})(-?)W(\d{2})(?:\2(\d))?$/.exec(input);
  if (weekDate) {
    const year = Number(weekDate[1]);
    const week = Number(weekDate[3]);
    const weekday = Number(weekDate[4] || 1);
    if ((!weekDate[4] && hasTime) || week < 1 || weekday < 1 || weekday > 7) {
      throw new RangeError(`Invalid week date: ${input}`);
    }
    const januaryFourth = new Temporal.PlainDate(year, 1, 4);
    const date = januaryFourth.add({
      days: 1 - januaryFourth.dayOfWeek + (week - 1) * 7 + weekday - 1,
    });
    if (date.yearOfWeek !== year || date.weekOfYear !== week) {
      throw new RangeError(`Invalid week date: ${input}`);
    }
    return date;
  }

  return Temporal.PlainDate.from(input);
};

const parseStringTimestamp = (timestamp: string): number => {
  const parts = /^([^Tt ]+)(?:[Tt ](.+))?$/.exec(timestamp.trim());
  if (!parts) throw new RangeError(`Invalid ISO timestamp: ${timestamp}`);

  const date = parseDate(parts[1], Boolean(parts[2]));
  if (!parts[2]) {
    return date.toPlainDateTime().toZonedDateTime(Temporal.Now.timeZoneId())
      .epochMilliseconds;
  }

  const time =
    /^(\d{2})(?:(:?)(\d{2})(?:\2(\d{2})(?:[.,](\d+))?)?)?(\s*[Zz]|[+-]\d{2}(?::?\d{2})?)?$/.exec(
      parts[2],
    );
  if (!time) throw new RangeError(`Invalid ISO time: ${timestamp}`);

  const [
    ,
    hours,
    separator,
    minutes = '00',
    seconds = '00',
    fraction = '',
    offset,
  ] = time;
  const extendedDate = parts[1].replace(/^[+-]/, '').includes('-');
  const milliseconds = fraction.slice(0, 3).padEnd(3, '0');
  if (
    (separator !== undefined && (separator === ':') !== extendedDate) ||
    Number(hours) > 24 ||
    Number(minutes) > 59 ||
    Number(seconds) > 59 ||
    (hours === '24' &&
      (minutes !== '00' || seconds !== '00' || milliseconds !== '000'))
  ) {
    throw new RangeError(`Invalid ISO time: ${timestamp}`);
  }

  const adjustedDate = hours === '24' ? date.add({ days: 1 }) : date;
  const adjustedHours = hours === '24' ? '00' : hours;
  const dateTime = `${adjustedDate}T${adjustedHours}:${minutes}:${seconds}.${milliseconds}`;
  if (offset) {
    return Temporal.Instant.from(`${dateTime}${offset.trim()}`)
      .epochMilliseconds;
  }
  return Temporal.PlainDateTime.from(dateTime).toZonedDateTime(
    Temporal.Now.timeZoneId(),
  ).epochMilliseconds;
};

const toEpochMilliseconds = (timestamp: number | string): number => {
  if (typeof timestamp === 'number') {
    return Temporal.Instant.fromEpochMilliseconds(Math.trunc(timestamp))
      .epochMilliseconds;
  }
  return parseStringTimestamp(timestamp);
};

export default toEpochMilliseconds;
