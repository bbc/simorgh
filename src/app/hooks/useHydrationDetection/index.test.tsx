import {
  waitFor,
  renderHook,
} from '#app/components/react-testing-library-with-providers';
import useHydrationDetection from '.';

describe('useHydrationDetection', () => {
  it('should return true after hydration (client-side)', async () => {
    const { result } = renderHook(() => useHydrationDetection());

    await waitFor(() => {
      expect(result.current).toBe(true);
    });
  });
});
