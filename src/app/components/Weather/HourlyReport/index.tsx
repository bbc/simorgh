import { FC } from 'react';
import { getEnvConfig } from '#app/lib/utilities/getEnvConfig';
import Text from '../../Text';
import VisuallyHiddenText from '../../VisuallyHiddenText';
import styles from '../index.module.scss';
import { WeatherReport } from '../types';
import getWeatherIcon from '../getWeatherIcon';

interface HourlyReportProps {
  report: WeatherReport;
}

const STATIC_ROOT = getEnvConfig().SIMORGH_PUBLIC_STATIC_ASSETS_ORIGIN;

const formatTime = (timeslot: string): string =>
  `${parseInt(timeslot, 10).toString().padStart(2, '0')}:00`;

const HourlyReport: FC<HourlyReportProps> = ({ report }) => {
  const { windDirectionAbbreviation, windSpeedKph } = report;
  const hasWindDirection = Boolean(windDirectionAbbreviation);
  const hasWindSpeed = typeof windSpeedKph === 'number';
  const iconSrc = getWeatherIcon(report.weatherType, true);

  return (
    <li className={styles.hourlyReport}>
      <Text
        as="time"
        dateTime={`${report.localDate}T${formatTime(report.timeslot)}`}
        fontVariant="sansBold"
        className={styles.timeSlot}
      >
        {formatTime(report.timeslot)}
      </Text>

      {iconSrc ? (
        <span className={styles.weatherIcon}>
          <img src={iconSrc} alt="" width={40} height={40} />
          <VisuallyHiddenText>{report.weatherTypeText}</VisuallyHiddenText>
        </span>
      ) : (
        <Text className={styles.hourlyCondition}>{report.weatherTypeText}</Text>
      )}

      <Text
        size="doublePica"
        fontVariant="sansBold"
        className={styles.temperature}
      >
        <bdi>{report.temperatureC}°C</bdi>
      </Text>

      {typeof report.precipitationProbabilityInPercent === 'number' && (
        <Text size="minion" className={styles.precipitation}>
          <img
            src={`${STATIC_ROOT}/images/weather/rain-chance.svg`}
            alt="Chance of rain"
            width={20}
            height={20}
          />
          <span>{report.precipitationProbabilityInPercent}%</span>
        </Text>
      )}

      {(hasWindDirection || hasWindSpeed) && (
        <span className={styles.windInfoContainer}>
          {hasWindDirection && (
            <img
              src={`${STATIC_ROOT}/images/weather/wind-${windDirectionAbbreviation?.toLowerCase()}.svg`}
              alt={windDirectionAbbreviation || ''}
              width={24}
              height={24}
            />
          )}
          {hasWindSpeed && (
            <Text size="minion" className={styles.windInfo}>
              {windSpeedKph} km/h
            </Text>
          )}
        </span>
      )}
    </li>
  );
};

export default HourlyReport;
