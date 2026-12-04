import webLogger from '#lib/logger.web';

const LS_KEY = 'bbc-weather-user-location';
const logger = webLogger();

export interface StoredLocation {
  locationId: string;
}

export const isLocationId = (value: unknown): value is string =>
  typeof value === 'string' && /^[0-9]{1,10}$/.test(value);

export const saveLocationToStorage = ({ locationId }: StoredLocation) => {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify({ locationId }));
    return true;
  } catch {
    logger.warn('weather_location_storage_unavailable');
    return false;
  }
};

export const clearLocationStorage = () => {
  try {
    localStorage.removeItem(LS_KEY);
  } catch {
    logger.warn('weather_location_storage_unavailable');
  }
};

export const getLocationFromStorage = (): StoredLocation | null => {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return null;
    const stored: unknown = JSON.parse(raw);
    if (
      typeof stored !== 'object' ||
      stored === null ||
      !('locationId' in stored) ||
      !isLocationId(stored.locationId)
    ) {
      logger.warn('weather_location_storage_invalid');
      clearLocationStorage();
      return null;
    }

    const location = { locationId: stored.locationId };
    if (raw !== JSON.stringify(location)) {
      clearLocationStorage();
      saveLocationToStorage(location);
    }
    return location;
  } catch {
    logger.warn('weather_location_storage_unreadable');
    clearLocationStorage();
    return null;
  }
};
