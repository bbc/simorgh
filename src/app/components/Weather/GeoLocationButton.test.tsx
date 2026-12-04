import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '../react-testing-library-with-providers';
import GeolocationButton from './GeoLocationButton';

describe('GeolocationButton', () => {
  const originalFetch = global.fetch;
  const originalGeolocation = navigator.geolocation;

  beforeEach(() => {
    Object.defineProperty(window, 'isSecureContext', {
      configurable: true,
      value: true,
    });
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: { getCurrentPosition: jest.fn() },
    });
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        response: { results: { results: [{ id: '3530597' }] } },
      }),
    });
  });

  afterEach(() => {
    global.fetch = originalFetch;
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: originalGeolocation,
    });
  });

  it('resolves coordinates only after activation and passes only the location ID', async () => {
    const onLocationFound = jest.fn().mockResolvedValue(undefined);
    render(<GeolocationButton onLocationFound={onLocationFound} />);
    expect(navigator.geolocation.getCurrentPosition).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Use my location' }));
    const callback = jest.mocked(navigator.geolocation.getCurrentPosition).mock
      .calls[0][0];
    await act(async () => {
      await callback({
        coords: { latitude: 19.43, longitude: -99.13 },
      } as GeolocationPosition);
    });
    const url = new URL(jest.mocked(fetch).mock.calls[0][0].toString());
    expect(url.hostname).toBe('locator-service.test.api.bbci.co.uk');
    expect(url.searchParams.get('api_key')).toBe(
      process.env.SIMORGH_WEATHER_LOCATOR_API_KEY,
    );
    expect(url.searchParams.get('latitude')).toBe('19.43');
    expect(onLocationFound).toHaveBeenCalledWith('3530597');
  });

  it('keeps the existing forecast available when permission is denied', async () => {
    const onLocationFound = jest.fn().mockResolvedValue(undefined);
    render(<GeolocationButton onLocationFound={onLocationFound} />);
    fireEvent.click(screen.getByRole('button', { name: 'Use my location' }));
    const callback = jest.mocked(navigator.geolocation.getCurrentPosition).mock
      .calls[0][1];
    act(() => callback?.({ code: 1 } as GeolocationPositionError));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Check your browser location permissions',
    );
    expect(onLocationFound).not.toHaveBeenCalled();
    expect(
      screen.getByRole('button', { name: 'Use my location' }),
    ).toBeEnabled();
  });

  it('reports locator HTTP errors instead of accepting an error response', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: false, status: 403 });
    const onLocationFound = jest.fn().mockResolvedValue(undefined);
    render(<GeolocationButton onLocationFound={onLocationFound} />);
    fireEvent.click(screen.getByRole('button', { name: 'Use my location' }));
    const callback = jest.mocked(navigator.geolocation.getCurrentPosition).mock
      .calls[0][0];
    await act(async () => {
      await callback({
        coords: { latitude: 19.43, longitude: -99.13 },
      } as GeolocationPosition);
    });
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Unable to load your location',
    );
    expect(onLocationFound).not.toHaveBeenCalled();
  });

  it('does not perform a lookup if unmounted before geolocation returns', async () => {
    const onLocationFound = jest.fn().mockResolvedValue(undefined);
    const { unmount } = render(
      <GeolocationButton onLocationFound={onLocationFound} />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Use my location' }));
    const callback = jest.mocked(navigator.geolocation.getCurrentPosition).mock
      .calls[0][0];
    unmount();
    await act(async () => {
      await callback({
        coords: { latitude: 19.43, longitude: -99.13 },
      } as GeolocationPosition);
    });
    await waitFor(() => expect(fetch).not.toHaveBeenCalled());
    expect(onLocationFound).not.toHaveBeenCalled();
  });
});
