import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '../react-testing-library-with-providers';
import Weather from '.';

jest.mock('./DayForecast', () => ({
  __esModule: true,
  default: () => <div>Day forecast</div>,
}));

jest.mock('./GeoLocationButton', () => ({
  __esModule: true,
  default: ({
    onLocationFound,
  }: {
    onLocationFound: (id: string) => Promise<void>;
  }) => (
    <button type="button" onClick={() => onLocationFound('2988507')}>
      Use my location
    </button>
  ),
}));

const response = (name: string) => ({
  location: { name },
  forecasts: [
    {
      summary: { report: { localDate: '2026-12-03' } },
      detailed: { reports: [] },
    },
  ],
});

const resolveForecast = (name: string) => ({
  ok: true,
  json: async () => response(name),
});

describe('Weather', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    localStorage.clear();
    global.fetch = jest.fn().mockResolvedValue(resolveForecast('Mexico City'));
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it('renders the service default forecast', async () => {
    render(<Weather locationId="3530597" />, { service: 'mundo' });
    expect(
      await screen.findByRole('heading', { name: 'Mexico City' }),
    ).toBeInTheDocument();
    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('/3530597'),
      expect.objectContaining({ signal: expect.any(AbortSignal) }),
    );
  });

  it('restores a saved location using replace navigation', async () => {
    localStorage.setItem(
      'bbc-weather-user-location',
      JSON.stringify({ locationId: '2988507' }),
    );
    const navigate = jest.fn().mockResolvedValue(undefined);
    render(
      <Weather
        locationId="3530597"
        useSavedLocation
        onLocationChange={navigate}
      />,
    );
    await waitFor(() => expect(navigate).toHaveBeenCalledWith('2988507', true));
  });

  it('never replaces an explicit shared location with a saved preference', async () => {
    localStorage.setItem(
      'bbc-weather-user-location',
      JSON.stringify({ locationId: '2988507' }),
    );
    const navigate = jest.fn().mockResolvedValue(undefined);
    render(<Weather locationId="3530597" onLocationChange={navigate} />);
    await screen.findByRole('heading', { name: 'Mexico City' });
    expect(navigate).not.toHaveBeenCalled();
  });

  it('ignores a stale response after changing location', async () => {
    let resolveOld!: (value: ReturnType<typeof resolveForecast>) => void;
    const oldRequest = new Promise<ReturnType<typeof resolveForecast>>(
      resolve => {
        resolveOld = resolve;
      },
    );
    global.fetch = jest
      .fn()
      .mockReturnValueOnce(oldRequest)
      .mockResolvedValueOnce(resolveForecast('Paris'));
    const { rerender } = render(<Weather locationId="3530597" />);
    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(1));
    rerender(<Weather locationId="2988507" />);
    expect(
      await screen.findByRole('heading', { name: 'Paris' }),
    ).toBeInTheDocument();
    await act(async () => resolveOld(resolveForecast('Mexico City')));
    expect(
      screen.queryByRole('heading', { name: 'Mexico City' }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Paris' })).toBeInTheDocument();
  });

  it('saves only the location ID after successful navigation', async () => {
    const navigate = jest.fn().mockResolvedValue(undefined);
    render(<Weather locationId="3530597" onLocationChange={navigate} />);
    fireEvent.click(screen.getByRole('button', { name: 'Use my location' }));
    await waitFor(() =>
      expect(localStorage.getItem('bbc-weather-user-location')).toBe(
        '{"locationId":"2988507"}',
      ),
    );
    expect(navigate).toHaveBeenCalledWith('2988507', false);
  });

  it('shows an error and allows retrying after an upstream failure', async () => {
    global.fetch = jest
      .fn()
      .mockResolvedValueOnce({ ok: false, status: 500 })
      .mockResolvedValueOnce(resolveForecast('Mexico City'));
    render(<Weather locationId="3530597" />);
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Unable to load the weather forecast',
    );
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(
      await screen.findByRole('heading', { name: 'Mexico City' }),
    ).toBeInTheDocument();
  });

  it('does not request the forecast again during hydration', async () => {
    render(
      <Weather
        locationId="3530597"
        initialWeatherData={{
          location: { name: 'Mexico City' },
          forecasts: [],
        }}
      />,
    );
    expect(
      await screen.findByRole('heading', { name: 'Mexico City' }),
    ).toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalled();
  });
});
