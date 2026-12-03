import { getEnvConfig } from '#app/lib/utilities/getEnvConfig';

const weatherIconAliases: Record<number, number> = { 35: 6 };

export default function getWeatherIcon(weatherType: number, light = false) {
  const iconCode = weatherIconAliases[weatherType] ?? weatherType;
  if (!Number.isInteger(iconCode) || iconCode < 0 || iconCode > 32) return null;
  return `${getEnvConfig().SIMORGH_PUBLIC_STATIC_ASSETS_ORIGIN}/images/weather/${iconCode}${light ? '-light' : ''}.svg`;
}
