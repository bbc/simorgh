import { useEffect, useRef, useState } from 'react';
import { getEnvConfig } from '#app/lib/utilities/getEnvConfig';
import { isLocationId } from './useLocationStorage';
import styles from './index.module.scss';

interface Props {
  onLocationFound: (locationId: string) => Promise<void>;
  disabled?: boolean;
}

const GeolocationButton = ({ onLocationFound, disabled }: Props) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const activeRequest = useRef<AbortController | null>(null);

  useEffect(
    () => () => {
      activeRequest.current?.abort();
      activeRequest.current = null;
    },
    [],
  );

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      return;
    }
    if (!window.isSecureContext) {
      setError('Geolocation requires a secure HTTPS connection.');
      return;
    }
    const { SIMORGH_WEATHER_LOCATOR_URL, SIMORGH_WEATHER_LOCATOR_API_KEY } =
      getEnvConfig();
    if (!SIMORGH_WEATHER_LOCATOR_URL || !SIMORGH_WEATHER_LOCATOR_API_KEY) {
      setError('Location lookup is not configured for this environment.');
      return;
    }

    activeRequest.current?.abort();
    const controller = new AbortController();
    activeRequest.current = controller;
    setLoading(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      async ({ coords: { latitude, longitude } }) => {
        if (controller.signal.aborted) return;
        const timeout = window.setTimeout(() => controller.abort(), 10000);
        try {
          const url = new URL(SIMORGH_WEATHER_LOCATOR_URL);
          url.search = new URLSearchParams({
            latitude: String(latitude),
            longitude: String(longitude),
            rs: '1',
            api_key: SIMORGH_WEATHER_LOCATOR_API_KEY,
            format: 'json',
          }).toString();
          const response = await fetch(url.toString(), {
            signal: controller.signal,
          });
          if (!response.ok) throw new Error('Location lookup failed.');
          const data = await response.json();
          const location = data?.response?.results?.results?.[0];
          if (!isLocationId(location?.id)) {
            throw new Error('No nearby weather location was found.');
          }
          if (!controller.signal.aborted) {
            await onLocationFound(location.id);
          }
        } catch {
          if (activeRequest.current === controller) {
            setError('Unable to load your location. Please try again.');
          }
        } finally {
          window.clearTimeout(timeout);
          if (activeRequest.current === controller) setLoading(false);
        }
      },
      () => {
        if (!controller.signal.aborted) {
          setError(
            'Unable to retrieve your location. Check your browser location permissions and try again.',
          );
          setLoading(false);
        }
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    );
  };

  return (
    <div>
      <button
        type="button"
        onClick={handleGetLocation}
        disabled={loading || disabled}
        className={styles.locationButton}
        aria-busy={loading}
      >
        {loading ? 'Finding your location...' : 'Use my location'}
      </button>
      {error && <p role="alert">{error}</p>}
    </div>
  );
};

export default GeolocationButton;
