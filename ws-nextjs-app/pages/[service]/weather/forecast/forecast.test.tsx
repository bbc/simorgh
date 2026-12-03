import { IncomingMessage, ServerResponse } from 'node:http';
import { Socket } from 'node:net';
import { GetServerSidePropsContext } from 'next';
import { useRouter } from 'next/router';
import {
  fireEvent,
  render,
  screen,
  waitFor,
} from '#app/components/react-testing-library-with-providers';
import { WeatherComponentProps } from '#app/components/Weather/types';
import services from '#app/lib/config/services';
import mockMatchMedia from '#testHelpers/mockMatchMedia';
import WeatherPage, { getServerSideProps } from './[[...location]].page';

jest.mock('#utilities/pageRequests/withRequestProps', () => ({
  __esModule: true,
  default: (handler: (context: GetServerSidePropsContext) => unknown) =>
    handler,
}));
jest.mock('#utilities/logResponseTime', () => jest.fn());
jest.mock('next/router', () => ({ useRouter: jest.fn() }));
jest.mock('#app/components/Weather', () => ({
  __esModule: true,
  default: ({ locationId, onLocationChange }: WeatherComponentProps) => (
    <button type="button" onClick={() => onLocationChange?.('2988507', false)}>
      {locationId}
    </button>
  ),
}));

const createContext = (
  service = 'mundo',
  location: string[] | undefined = undefined,
) => {
  const req = Object.assign(new IncomingMessage(new Socket()), { cookies: {} });
  return {
    req,
    res: new ServerResponse(req),
    params: { service, ...(location ? { location } : {}) },
    query: {},
    resolvedUrl: `/${service}/weather/forecast/${location?.join('/') || ''}`,
  } satisfies GetServerSidePropsContext;
};

describe('weather forecast route', () => {
  const originalFetch = global.fetch;
  const forecast = {
    location: { name: 'Mexico City' },
    forecasts: [
      {
        summary: { report: { localDate: '2026-12-03' } },
        detailed: { reports: [] },
      },
    ],
  };

  beforeEach(() => {
    mockMatchMedia();
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => forecast,
    });
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it('renders the service default on the server with public cache headers', async () => {
    const context = createContext();
    const result = await getServerSideProps(context);
    expect(result).toEqual({
      props: expect.objectContaining({
        service: 'mundo',
        status: 200,
        serverLocationId: '3530597',
        initialWeatherData: forecast,
      }),
    });
    expect(context.res.getHeader('Cache-Control')).toContain('public');
  });

  it('loads the explicit shareable location rather than the service default', async () => {
    await getServerSideProps(createContext('mundo', ['2988507']));
    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('/2988507'),
      expect.any(Object),
    );
  });

  it.each(services)('serves a default forecast for %s', async service => {
    const result = await getServerSideProps(createContext(service));
    expect(result).toEqual({
      props: expect.objectContaining({
        service,
        status: 200,
        serverLocationId: expect.stringMatching(/^[0-9]+$/),
        initialWeatherData: forecast,
      }),
    });
  });

  it.each([
    ['unknown-service', undefined],
    ['mundo', ['invalid']],
    ['mundo', ['2988507', 'extra']],
  ])(
    'returns 404 for unsupported routes (%s, %s)',
    async (service, location) => {
      expect(
        await getServerSideProps(createContext(service, location)),
      ).toEqual({ notFound: true });
      expect(fetch).not.toHaveBeenCalled();
    },
  );

  it('does not cache upstream failures as successful forecasts', async () => {
    global.fetch = jest.fn().mockRejectedValue(new Error('Unavailable'));
    const context = createContext();
    await getServerSideProps(context);
    expect(context.res.statusCode).toBe(502);
    expect(context.res.getHeader('Cache-Control')).toBe('no-store');
  });

  it('adds a shareable location with shallow routing and follows history state', async () => {
    const router = {
      basePath: '',
      pathname: '/[service]/weather/forecast/[[...location]]',
      route: '/[service]/weather/forecast/[[...location]]',
      asPath: '/mundo/weather/forecast/',
      isLocaleDomain: false,
      isFallback: false,
      isReady: true,
      isPreview: false,
      query: {},
      push: jest.fn().mockResolvedValue(true),
      replace: jest.fn().mockResolvedValue(true),
      reload: jest.fn(),
      back: jest.fn(),
      forward: jest.fn(),
      prefetch: jest.fn().mockResolvedValue(undefined),
      beforePopState: jest.fn(),
      events: { on: jest.fn(), off: jest.fn(), emit: jest.fn() },
    };
    jest.mocked(useRouter).mockReturnValue(router);
    const { rerender } = render(
      <WeatherPage
        serverLocationId="3530597"
        initialWeatherData={{
          location: { name: 'Mexico City' },
          forecasts: [],
        }}
      />,
      { service: 'mundo' },
    );
    fireEvent.click(await screen.findByRole('button', { name: '3530597' }));
    await waitFor(() =>
      expect(router.push).toHaveBeenCalledWith(
        {
          pathname: '/[service]/weather/forecast/[[...location]]',
          query: { service: 'mundo', location: ['2988507'] },
        },
        undefined,
        { shallow: true, scroll: false },
      ),
    );
    jest.mocked(useRouter).mockReturnValue({
      ...router,
      query: { location: ['2988507'] },
    });
    rerender(
      <WeatherPage
        serverLocationId="3530597"
        initialWeatherData={{
          location: { name: 'Mexico City' },
          forecasts: [],
        }}
      />,
    );
    expect(screen.getByRole('button', { name: '2988507' })).toBeInTheDocument();
    jest.mocked(useRouter).mockReturnValue(router);
    rerender(
      <WeatherPage
        serverLocationId="3530597"
        initialWeatherData={{
          location: { name: 'Mexico City' },
          forecasts: [],
        }}
      />,
    );
    expect(screen.getByRole('button', { name: '3530597' })).toBeInTheDocument();
  });
});
