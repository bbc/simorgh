import { renderHook } from '@testing-library/react';
import { renderToString } from 'react-dom/server';

import useIsIOSStandalone from '#app/hooks/useIsIOSStandalone';
import useIsPWA from './index';

describe('useIsPWA', () => {
  const originalMatchMedia = window.matchMedia;
  const originalNavigator = window.navigator;

  afterEach(() => {
    window.matchMedia = originalMatchMedia;
    window.navigator = originalNavigator;
    jest.restoreAllMocks();
  });

  function mockMatchMedia(queries: Record<string, boolean>) {
    window.matchMedia = jest.fn().mockImplementation((query: string) => ({
      matches: !!queries[query],
    }));
  }

  it('returns false when not in any PWA display mode', () => {
    mockMatchMedia({ '(display-mode: browser)': true });
    const { result } = renderHook(() => useIsPWA());
    expect(result.current).toBe(false);
  });

  it('returns false on initial render (server-side), even in a PWA display mode', () => {
    mockMatchMedia({ '(display-mode: standalone)': true });
    let isPWA: boolean | undefined;
    const Probe = () => {
      isPWA = useIsPWA();
      return null;
    };

    renderToString(<Probe />);

    expect(isPWA).toBe(false);
  });

  it('returns true when iOS standalone', () => {
    mockMatchMedia({});
    jest
      .spyOn(window, 'navigator', 'get')
      .mockImplementation(() => ({ standalone: true }) as unknown as Navigator);
    const { result } = renderHook(() => useIsPWA());
    expect(result.current).toBe(true);
  });

  it('identifies iOS standalone separately from display modes', () => {
    mockMatchMedia({});
    jest
      .spyOn(window, 'navigator', 'get')
      .mockImplementation(() => ({ standalone: true }) as unknown as Navigator);
    const { result } = renderHook(() => useIsIOSStandalone());
    expect(result.current).toBe(true);
  });

  it('does not identify browser display modes as iOS standalone', () => {
    mockMatchMedia({ '(display-mode: fullscreen)': true });
    const { result } = renderHook(() => useIsIOSStandalone());
    expect(result.current).toBe(false);
  });

  it.each([
    '(display-mode: standalone)',
    '(display-mode: minimal-ui)',
    '(display-mode: fullscreen)',
    '(display-mode: window-controls-overlay)',
  ])('returns true when %s is matched', mediaQuery => {
    mockMatchMedia({ [mediaQuery]: true });
    const { result } = renderHook(() => useIsPWA());
    expect(result.current).toBe(true);
  });
});
