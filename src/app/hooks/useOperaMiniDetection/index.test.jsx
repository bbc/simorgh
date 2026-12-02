import { renderHook } from '#app/components/react-testing-library-with-providers';
import { renderToString } from 'react-dom/server';
import useOperaMiniDetection from '.';

describe('useOperaMiniDetection', () => {
  beforeEach(() => {
    delete window.operamini;
  });

  afterEach(() => {
    delete window.operamini;
  });

  it('returns false during server rendering even on Opera Mini', () => {
    window.operamini = true;
    let isOperaMini;
    const Probe = () => {
      isOperaMini = useOperaMiniDetection();
      return null;
    };

    renderToString(<Probe />);

    expect(isOperaMini).toBe(false);
  });

  it('should return true when on Opera Mini', () => {
    window.operamini = true;
    const { result } = renderHook(() => useOperaMiniDetection());
    expect(result.current).toBe(true);
  });

  it('should return false when not on Opera Mini', () => {
    window.operamini = false;
    const { result } = renderHook(() => useOperaMiniDetection());
    expect(result.current).toBe(false);
  });
});
