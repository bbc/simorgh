import { FC } from 'react';
import { getEnvConfig } from '#app/lib/utilities/getEnvConfig';
import Text from '../../Text';
import VisuallyHiddenText from '../../VisuallyHiddenText';
import styles from '../index.module.scss';
import { DayForecast as DayForecastType } from '../types';
import getWeatherIcon from '../getWeatherIcon';
import formatForecastDate from '../formatForecastDate';

interface DayForecastProps {
  forecast: DayForecastType;
  selected?: boolean;
  detailsId?: string;
  datetimeLocale?: string;
  onSelect: () => void;
}

const STATIC_ROOT = getEnvConfig().SIMORGH_PUBLIC_STATIC_ASSETS_ORIGIN;

const DayForecast: FC<DayForecastProps> = ({
  forecast,
  selected = false,
  detailsId,
  onSelect,
  datetimeLocale,
}) => {
  const { report: summary } = forecast.summary;
  const iconSrc = getWeatherIcon(summary.weatherType, true);
  const date = formatForecastDate({
    localDate: summary.localDate,
    datetimeLocale,
  });

  return (
    <button
      type="button"
      className={styles.dayHeader}
      onClick={onSelect}
      aria-pressed={selected}
      aria-controls={detailsId}
    >
      <Text
        as="time"
        dateTime={summary.localDate}
        aria-label={date}
        fontVariant="sansBold"
        className={styles.headerDate}
      >
        {formatForecastDate({
          localDate: summary.localDate,
          datetimeLocale,
          short: true,
        })}
      </Text>
      <span className={styles.daySummary}>
        {iconSrc && (
          <span className={styles.weatherIcon}>
            <img src={iconSrc} alt="" width={48} height={48} />
          </span>
        )}
        <span className={styles.highLow}>
          {typeof summary.maxTempC === 'number' && (
            <Text
              size="greatPrimer"
              fontVariant="sansBold"
              className={styles.headerTemp}
            >
              <VisuallyHiddenText>High </VisuallyHiddenText>
              <bdi>{summary.maxTempC}°C</bdi>
            </Text>
          )}
          {typeof summary.minTempC === 'number' && (
            <Text className={styles.headerLow}>
              <VisuallyHiddenText>Low </VisuallyHiddenText>
              <bdi>{summary.minTempC}°C</bdi>
            </Text>
          )}
        </span>
        {selected || !iconSrc ? (
          <Text className={styles.condition}>{summary.weatherTypeText}</Text>
        ) : (
          <VisuallyHiddenText>{summary.weatherTypeText}</VisuallyHiddenText>
        )}
      </span>
      {typeof summary.precipitationProbabilityInPercent === 'number' && (
        <Text size="brevier" className={styles.precipitationDay}>
          <img
            src={`${STATIC_ROOT}/images/weather/rain-chance.svg`}
            alt="Chance of rain"
            width={15}
            height={15}
          />
          <span>{summary.precipitationProbabilityInPercent}%</span>
        </Text>
      )}
    </button>
  );
};

export default DayForecast;
