import { useEffect, useId, useRef, useState } from 'react';
import clsx from 'clsx';
import Heading from '../Heading';
import Paragraph from '../Paragraph';
import Text from '../Text';
import DayForecast from './DayForecast';
import HourlyReport from './HourlyReport';
import GeolocationButton from './GeoLocationButton';
import styles from './index.module.scss';
import { WeatherComponentProps, WeatherForecast } from './types';
import fetchForecast from './fetchForecast';
import formatForecastDate from './formatForecastDate';
import {
  getLocationFromStorage,
  saveLocationToStorage,
} from './useLocationStorage';

const Weather = ({
  locationId,
  className,
  datetimeLocale,
  initialWeatherData = null,
  useSavedLocation = false,
  onLocationChange,
}: WeatherComponentProps) => {
  const [weatherData, setWeatherData] = useState<WeatherForecast | null>(
    initialWeatherData,
  );
  const [loading, setLoading] = useState(!initialWeatherData);
  const [error, setError] = useState<string | null>(null);
  const [storageError, setStorageError] = useState(false);
  const [ready, setReady] = useState(false);
  const [retry, setRetry] = useState(0);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const restored = useRef(false);
  const detailsId = useId();
  const selectedForecast =
    weatherData?.forecasts.find(
      forecast => forecast.summary.report.localDate === selectedDate,
    ) || weatherData?.forecasts[0];

  useEffect(() => {
    if (restored.current) return;
    restored.current = true;
    const stored = getLocationFromStorage();
    if (
      useSavedLocation &&
      stored &&
      stored.locationId !== locationId &&
      onLocationChange
    ) {
      onLocationChange(stored.locationId, true).catch(() => {
        setError('Unable to open your saved location. Please try again.');
      });
    }
    setReady(true);
  }, [locationId, onLocationChange, useSavedLocation]);

  useEffect(() => {
    if (!ready) return undefined;
    const controller = new AbortController();
    let active = true;
    setSelectedDate(null);
    setError(null);
    if (initialWeatherData && retry === 0) {
      setWeatherData(initialWeatherData);
      setLoading(false);
      return undefined;
    }
    setLoading(true);
    setWeatherData(null);
    const timeout = window.setTimeout(() => controller.abort(), 10000);
    fetchForecast(locationId, controller.signal)
      .then(data => {
        if (active) setWeatherData(data);
      })
      .catch(() => {
        if (active) {
          setError('Unable to load the weather forecast. Please try again.');
        }
      })
      .finally(() => {
        window.clearTimeout(timeout);
        if (active) setLoading(false);
      });
    return () => {
      active = false;
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [locationId, initialWeatherData, ready, retry]);

  const handleLocationFound = async (newLocationId: string) => {
    if (onLocationChange) {
      await onLocationChange(newLocationId, false);
      setStorageError(!saveLocationToStorage({ locationId: newLocationId }));
    }
  };

  return (
    <div className={clsx(styles.container, className)}>
      <div className={styles.locationHeader}>
        {weatherData && !error && (
          <div>
            <Heading
              level={2}
              size="canon"
              fontVariant="sansRegular"
              className={styles.header}
            >
              {weatherData.location.name}
            </Heading>
            {weatherData.forecasts.length > 0 && (
              <Text className={styles.forecastLabel}>
                <bdi>{weatherData.forecasts.length}-day forecast</bdi>
              </Text>
            )}
          </div>
        )}
        {onLocationChange && (
          <div className={styles.locationControls}>
            <GeolocationButton
              key={locationId}
              onLocationFound={handleLocationFound}
            />
          </div>
        )}
      </div>
      {storageError && (
        <Paragraph role="status" className={styles.feedback}>
          Your location could not be saved in this browser.
        </Paragraph>
      )}
      {loading && (
        <p className={styles.loading} role="status">
          Loading weather forecast...
        </p>
      )}
      {error && (
        <div role="alert">
          <Paragraph className={styles.error}>{error}</Paragraph>
          <button
            type="button"
            className={styles.locationButton}
            onClick={() => setRetry(value => value + 1)}
          >
            Try again
          </button>
        </div>
      )}
      {!loading && !error && weatherData && (
        <>
          <div className={styles.dailyForecast}>
            <Heading
              level={3}
              size="greatPrimer"
              className={styles.sectionHeading}
            >
              Day by day forecast
            </Heading>
            <div
              className={styles.dayScroller}
              role="region"
              aria-label="Day by day forecast"
              // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- The overflow region needs keyboard scrolling.
              tabIndex={0}
            >
              <ol className={styles.dayList} role="list">
                {weatherData.forecasts.map(forecast => {
                  const date = forecast.summary.report.localDate;
                  const selected =
                    selectedForecast?.summary.report.localDate === date;
                  return (
                    <li
                      key={date}
                      className={styles.dayContainer}
                      data-selected={selected}
                    >
                      <DayForecast
                        forecast={forecast}
                        selected={selected}
                        detailsId={detailsId}
                        datetimeLocale={datetimeLocale}
                        onSelect={() => setSelectedDate(date)}
                      />
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
          {selectedForecast && (
            <section
              className={styles.dayContent}
              id={detailsId}
              aria-labelledby={`${detailsId}-heading`}
            >
              <div className={styles.hourlyHeading}>
                <Heading
                  level={3}
                  size="greatPrimer"
                  className={styles.sectionHeading}
                  id={`${detailsId}-heading`}
                >
                  Hour by hour forecast
                </Heading>
                <Text
                  as="time"
                  className={styles.forecastDate}
                  dateTime={selectedForecast.summary.report.localDate}
                >
                  {formatForecastDate({
                    localDate: selectedForecast.summary.report.localDate,
                    datetimeLocale,
                  })}
                </Text>
              </div>
              {selectedForecast.detailed.reports.length > 0 ? (
                <div
                  className={styles.hourlyScroller}
                  role="region"
                  aria-label="Hourly forecast"
                  // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- The overflow region needs keyboard scrolling.
                  tabIndex={0}
                >
                  <ol className={styles.hourlyReports} role="list">
                    {selectedForecast.detailed.reports.map(report => (
                      <HourlyReport
                        key={`${report.localDate}-${report.timeslot}`}
                        report={report}
                      />
                    ))}
                  </ol>
                </div>
              ) : (
                <Paragraph role="status" className={styles.feedback}>
                  Hourly forecasts are not available for this day.
                </Paragraph>
              )}
              <div className={styles.forecastFooter}>
                <dl className={styles.sunTimes}>
                  {selectedForecast.summary.report.sunrise && (
                    <div>
                      <dt>Sunrise</dt>
                      <dd>
                        <bdi>{selectedForecast.summary.report.sunrise}</bdi>
                      </dd>
                    </div>
                  )}
                  {selectedForecast.summary.report.sunset && (
                    <div>
                      <dt>Sunset</dt>
                      <dd>
                        <bdi>{selectedForecast.summary.report.sunset}</bdi>
                      </dd>
                    </div>
                  )}
                </dl>
                <Text size="brevier" className={styles.units}>
                  <bdi>
                    All times are local. Temperatures in °C. Wind speeds in
                    km/h.
                  </bdi>
                </Text>
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
};

export default Weather;
