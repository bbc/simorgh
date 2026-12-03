import { FC } from 'react';
import clsx from 'clsx';
import { getEnvConfig } from '#app/lib/utilities/getEnvConfig';
import Text from '../../Text';
import VisuallyHiddenText from '../../VisuallyHiddenText';
import HourlyReport from '../HourlyReport';
import styles from '../index.module.scss';
import { DayForecast as DayForecastType } from '../types';
import getWeatherIcon from '../getWeatherIcon';

interface DayForecastProps {
  forecast: DayForecastType;
  expanded?: boolean;
  datetimeLocale?: string;
  onToggle: () => void;
}

const STATIC_ROOT = getEnvConfig().SIMORGH_PUBLIC_STATIC_ASSETS_ORIGIN;

const formatLocalDate = (localDate: string, datetimeLocale = 'en-GB') => {
  if (!localDate) return '';

  return new Date(`${localDate.slice(0, 10)}T00:00:00Z`).toLocaleDateString(
    datetimeLocale,
    { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' },
  );
};

const DayForecast: FC<DayForecastProps> = ({
  forecast,
  expanded = false,
  onToggle,
  datetimeLocale,
}) => {
  const summary = forecast.summary?.report;
  const reports = forecast.detailed?.reports || [];
  const contentId = `day-content-${summary?.localDate}`;
  const iconSrc = summary ? getWeatherIcon(summary.weatherType, true) : null;

  return (
    <div className={styles.dayContainer}>
      <button
        type="button"
        className={styles.dayHeader}
        onClick={onToggle}
        aria-expanded={expanded}
        aria-controls={expanded ? contentId : undefined}
      >
        <span className={styles.headerGroup}>
          {iconSrc ? (
            <span className={styles.weatherIcon}>
              <img src={iconSrc} alt="" width={32} height={32} />
              <VisuallyHiddenText>
                {summary?.weatherTypeText}
              </VisuallyHiddenText>
            </span>
          ) : (
            <Text>{summary?.weatherTypeText}</Text>
          )}
          <Text fontVariant="sansBold" className={styles.headerTemp}>
            {typeof summary?.maxTempC === 'number'
              ? `${summary.maxTempC}°C`
              : ''}
          </Text>
          <Text className={styles.headerDate}>
            {formatLocalDate(summary?.localDate || '', datetimeLocale)}
          </Text>
          {typeof summary?.precipitationProbabilityInPercent === 'number' && (
            <Text size="minion" className={styles.precipitationDay}>
              <img
                src={`${STATIC_ROOT}/images/weather/rain-chance.svg`}
                alt="Chance of rain"
                width={15}
                height={15}
              />
              <span>{summary.precipitationProbabilityInPercent}%</span>
            </Text>
          )}
        </span>
        <span
          className={clsx(styles.expandIcon, expanded && styles.expanded)}
          aria-hidden="true"
        >
          ▼
        </span>
      </button>

      {expanded && (
        <div className={styles.dayContent} id={contentId}>
          <div className={styles.hourlyReports}>
            {reports.map(report => (
              <HourlyReport
                key={`${report.localDate}-${report.timeslot}`}
                report={report}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default DayForecast;
