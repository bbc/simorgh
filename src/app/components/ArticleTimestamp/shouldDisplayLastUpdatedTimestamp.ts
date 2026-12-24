import { isLastRelative, isSameDay, isToday } from './helpers';

interface PublishedTimestamps {
  firstPublished: number;
  lastPublished: number;
}

export const hasBeenUpdated = ({
  timeDifferenceMinutes,
  minutesTolerance,
}: {
  timeDifferenceMinutes: number;
  minutesTolerance: number;
}): boolean => timeDifferenceMinutes > minutesTolerance;

export const publishedAndUpdatedToday = ({
  firstPublished,
  lastPublished,
}: PublishedTimestamps): boolean =>
  isToday(firstPublished) && isSameDay(firstPublished, lastPublished);

const shouldDisplayLastUpdatedTimestamp = ({
  minutesTolerance,
  firstPublished,
  lastPublished,
}: PublishedTimestamps & { minutesTolerance: number }): boolean => {
  const timeDifferenceMinutes = (lastPublished - firstPublished) / 1000 / 60;
  const isUpdated = hasBeenUpdated({ timeDifferenceMinutes, minutesTolerance });
  const isPublishedAndUpdatedToday = publishedAndUpdatedToday({
    firstPublished,
    lastPublished,
  });
  const updatedWithinRelativeTimePeriod = isLastRelative(lastPublished);
  const publishedAndUpdatedOnDifferentDays = !isSameDay(
    firstPublished,
    lastPublished,
  );

  return (
    isUpdated &&
    (isPublishedAndUpdatedToday ||
      updatedWithinRelativeTimePeriod ||
      publishedAndUpdatedOnDifferentDays)
  );
};

export default shouldDisplayLastUpdatedTimestamp;
