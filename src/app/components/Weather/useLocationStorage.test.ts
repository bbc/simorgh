import {
  getLocationFromStorage,
  saveLocationToStorage,
} from './useLocationStorage';

const key = 'bbc-weather-user-location';

describe('weather location storage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('persists only the forecast location ID', () => {
    expect(saveLocationToStorage({ locationId: '3530597' })).toBe(true);
    expect(localStorage.getItem(key)).toBe('{"locationId":"3530597"}');
  });

  it('removes coordinates saved by the old spike when restoring its preference', () => {
    localStorage.setItem(
      key,
      JSON.stringify({
        locationId: '3530597',
        locationName: 'Mexico City',
        latitude: 19.43,
        longitude: -99.13,
      }),
    );
    expect(getLocationFromStorage()).toEqual({ locationId: '3530597' });
    expect(localStorage.getItem(key)).toBe('{"locationId":"3530597"}');
  });

  it.each(['null', '{}', 'not json', '{"locationId":"../../foo"}'])(
    'discards invalid saved data: %s',
    value => {
      localStorage.setItem(key, value);
      expect(getLocationFromStorage()).toBeNull();
      expect(localStorage.getItem(key)).toBeNull();
    },
  );
});
