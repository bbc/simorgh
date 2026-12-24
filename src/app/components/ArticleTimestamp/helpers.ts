import moment, { MomentInput } from 'moment-timezone';
import isTenHoursAgo from '#lib/utilities/isTenHoursAgo';
import { formatDate, formatDateAndTime } from './timeFormats';

export const isFirstRelative = (
  lastPublished: number,
  firstPublished: number,
): boolean => lastPublished === firstPublished && isTenHoursAgo(firstPublished);

export const isLastRelative = (lastPublished: number): boolean =>
  isTenHoursAgo(lastPublished);

export const isSameDay = (
  dayToCompare: MomentInput,
  timestamp: MomentInput,
): boolean => moment(dayToCompare).isSame(timestamp, 'day');

export const isToday = (timestamp: MomentInput): boolean =>
  isSameDay(Date.now(), timestamp);

export const formatType = ({
  lastPublished = null,
  firstPublished,
  datetimeLocale = 'en-gb',
}: {
  lastPublished?: number | null;
  firstPublished: number | null;
  datetimeLocale?: string;
}): string => {
  if (isToday(lastPublished) || isToday(firstPublished)) {
    if (
      lastPublished &&
      firstPublished &&
      !isSameDay(lastPublished, firstPublished)
    ) {
      return formatDate(datetimeLocale);
    }
    return formatDateAndTime(datetimeLocale);
  }
  return formatDate(datetimeLocale);
};
