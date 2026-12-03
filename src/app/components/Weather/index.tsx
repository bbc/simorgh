import { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import Heading from '../Heading';
import Paragraph from '../Paragraph';
import DayForecast from './DayForecast';
import GeolocationButton from './GeoLocationButton';
import styles from './index.module.scss';
import { WeatherComponentProps, WeatherForecast } from './types';
import fetchForecast from './fetchForecast';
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
  const [expandedDays, setExpandedDays] = useState<Record<string, boolean>>({});
  const restored = useRef(false);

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
    setExpandedDays({});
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
      {onLocationChange && (
        <div className={styles.locationControls}>
          <GeolocationButton
            key={locationId}
            onLocationFound={handleLocationFound}
          />
        </div>
      )}
      {storageError && (
        <Paragraph role="status">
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
          <button type="button" onClick={() => setRetry(value => value + 1)}>
            Try again
          </button>
        </div>
      )}
      {!loading && !error && weatherData && (
        <>
          <Heading level={2} size="greatPrimer" className={styles.header}>
            {weatherData.location.name}
          </Heading>
          {weatherData.forecasts.map(forecast => {
            const date = forecast.summary.report.localDate;
            return (
              <DayForecast
                key={date}
                forecast={forecast}
                expanded={!!expandedDays[date]}
                datetimeLocale={datetimeLocale}
                onToggle={() =>
                  setExpandedDays(previous => ({
                    ...previous,
                    [date]: !previous[date],
                  }))
                }
              />
            );
          })}
        </>
      )}
    </div>
  );
};

export default Weather;
