import { WeatherForecast } from './types';
import { isLocationId } from './useLocationStorage';

export class ForecastError extends Error {
  status: number;

  constructor(message: string, status = 502) {
    super(message);
    this.status = status;
  }
}

export default async function fetchForecast(
  locationId: string,
  signal?: AbortSignal,
): Promise<WeatherForecast> {
  if (!isLocationId(locationId)) {
    throw new ForecastError('Invalid weather location.', 404);
  }

  const response = await fetch(
    `https://weather-broker-cdn.api.bbci.co.uk/en/forecast/aggregated/${locationId}`,
    { signal },
  );
  if (!response.ok) {
    throw new ForecastError(
      'Unable to load the weather forecast. Please try again.',
      response.status,
    );
  }

  const data: WeatherForecast = await response.json();
  if (
    !data?.location?.name ||
    !Array.isArray(data.forecasts) ||
    !data.forecasts.length ||
    !data.forecasts.every(
      forecast =>
        forecast?.summary?.report?.localDate &&
        Array.isArray(forecast?.detailed?.reports),
    )
  ) {
    throw new ForecastError('The weather forecast is currently unavailable.');
  }
  return data;
}
