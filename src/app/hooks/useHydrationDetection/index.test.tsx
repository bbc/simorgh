import { renderToString } from 'react-dom/server';

import {
  renderHook,
  waitFor,
} from '#app/components/react-testing-library-with-providers';
import useHydrationDetection from '.';

describe('useHydrationDetection', () => {
  it('should return false on initial render (server-side)', () => {
    let isHydrated: boolean | undefined;
    const Probe = () => {
      isHydrated = useHydrationDetection();
      return null;
    };

    renderToString(<Probe />);

    expect(isHydrated).toBe(false);
  });

  it('should return true after hydration (client-side)', async () => {
    const { result } = renderHook(() => useHydrationDetection());

    await waitFor(() => {
      expect(result.current).toBe(true);
    });
  });
});
