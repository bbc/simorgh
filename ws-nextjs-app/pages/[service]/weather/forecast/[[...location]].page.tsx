import { use, useCallback } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import services from '#app/lib/config/services';
import { ServiceConfig } from '#app/models/types/serviceConfig';
import { getVariant } from '#app/lib/utilities/variantHandler';
import { ServiceContext } from '#app/contexts/ServiceContext';
import { STATIC_PAGE } from '#app/routes/utils/pageTypes';
import Weather from '#app/components/Weather';
import Heading from '#app/components/Heading';
import { WeatherForecast } from '#app/components/Weather/types';
import fetchForecast, {
  ForecastError,
} from '#app/components/Weather/fetchForecast';
import { isLocationId } from '#app/components/Weather/useLocationStorage';
import styles from '#app/components/Weather/index.module.scss';
import nodeLogger from '#lib/logger.node';
import withRequestProps from '#utilities/pageRequests/withRequestProps';
import logResponseTime from '#utilities/logResponseTime';

const logger = nodeLogger(__filename);

export const getServerSideProps = withRequestProps(async context => {
  logResponseTime({ path: context.resolvedUrl }, context.res, () => null);
  const service = services.find(name => name === context.params?.service);
  const location = context.params?.location;
  if (
    !service ||
    (location !== undefined &&
      (!Array.isArray(location) ||
        location.length !== 1 ||
        !isLocationId(location[0])))
  ) {
    return { notFound: true };
  }

  const config: { service: Record<string, ServiceConfig> } = await import(
    `#app/lib/config/services/${service}`
  );
  const variant = getVariant({ service, variant: null });
  const weather = config.service[variant]?.weather;
  if (!weather) return { notFound: true };

  const locationId = location?.[0] || weather.defaultLocation;
  try {
    const initialWeatherData = await fetchForecast(
      locationId,
      AbortSignal.timeout(10000),
    );
    context.res.setHeader(
      'Cache-Control',
      'public, max-age=300, stale-while-revalidate=600, stale-if-error=3600',
    );
    return {
      props: {
        service,
        status: 200,
        pageType: STATIC_PAGE,
        pathname: context.resolvedUrl.split('?')[0],
        pageData: { metadata: { type: STATIC_PAGE } },
        serverLocationId: locationId,
        initialWeatherData,
      },
    };
  } catch (error) {
    if (error instanceof ForecastError && error.status === 404) {
      return { notFound: true };
    }
    logger.error('weather_forecast_fetch_error', { locationId });
    context.res.setHeader('Cache-Control', 'no-store');
    context.res.statusCode = 502;
    return {
      props: {
        service,
        status: 502,
        pageType: STATIC_PAGE,
        pathname: context.resolvedUrl.split('?')[0],
      },
    };
  }
});

interface Props {
  serverLocationId: string;
  initialWeatherData: WeatherForecast;
}

const WeatherPage = ({ serverLocationId, initialWeatherData }: Props) => {
  const router = useRouter();
  const { service, datetimeLocale, weather, brandName, dir } =
    use(ServiceContext);
  const { location } = router.query;
  const explicitLocationId = Array.isArray(location) ? location[0] : undefined;
  const locationId = explicitLocationId || serverLocationId;
  const onLocationChange = useCallback(
    async (id: string, replace: boolean) => {
      const url = {
        pathname: '/[service]/weather/forecast/[[...location]]',
        query: { service, location: [id] },
      };
      const navigated = await router[replace ? 'replace' : 'push'](
        url,
        undefined,
        {
          shallow: true,
          scroll: false,
        },
      );
      if (!navigated) throw new Error('Weather navigation was cancelled.');
    },
    [router, service],
  );

  return (
    <main id="content" className={styles.page} tabIndex={-1} dir={dir}>
      <Head>
        <title>{`${weather?.title} - ${brandName}`}</title>
        <link
          rel="canonical"
          href={`https://www.bbc.com/${service}/weather/forecast/${locationId}`}
        />
      </Head>
      <Heading level={1} size="greatPrimer" className={styles.title}>
        {weather?.title}
      </Heading>
      <Weather
        locationId={locationId}
        datetimeLocale={datetimeLocale}
        useSavedLocation={!explicitLocationId}
        initialWeatherData={
          locationId === serverLocationId ? initialWeatherData : null
        }
        onLocationChange={onLocationChange}
      />
    </main>
  );
};

export default WeatherPage;
