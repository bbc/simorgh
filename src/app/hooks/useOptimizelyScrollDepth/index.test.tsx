import { PropsWithChildren, StrictMode } from 'react';
import {
  renderHook,
  act,
  cleanup,
  fireEvent,
} from '#app/components/react-testing-library-with-providers';

import { OptimizelyProvider, ReactSDKClient } from '@optimizely/react-sdk';
import { RequestContextProvider } from '#contexts/RequestContext';
import { ARTICLE_PAGE } from '#app/routes/utils/pageTypes';
import { PageTypes, Services } from '#app/models/types/global';
import useOptimizelyScrollDepth from '.';

const optimizelyMock = {
  onReady: jest.fn(() => Promise.resolve()),
  setUser: jest.fn(() => Promise.resolve()),
  track: jest.fn(),
} satisfies Partial<ReactSDKClient>;

interface Props {
  pageType?: PageTypes;
  isAmp?: boolean;
  service?: Services;
  mockOptimizely?: Partial<ReactSDKClient>;
}

const wrapper = ({
  isAmp = false,
  pageType = ARTICLE_PAGE,
  service = 'news',
  children,
  mockOptimizely = optimizelyMock,
}: PropsWithChildren<Props>) => (
  <RequestContextProvider
    isAmp={isAmp}
    pageType={pageType}
    service={service}
    pathname="/pathname"
  >
    <OptimizelyProvider
      optimizely={mockOptimizely as ReactSDKClient}
      isServerSide
    >
      {children}
    </OptimizelyProvider>
  </RequestContextProvider>
);

describe('useOptimizelyScrollDepth', () => {
  let addEventListenerSpy: jest.SpyInstance;
  let removeEventListenerSpy: jest.SpyInstance;

  beforeEach(() => {
    jest.clearAllMocks();
    addEventListenerSpy = jest.spyOn(document, 'addEventListener');
    removeEventListenerSpy = jest.spyOn(document, 'removeEventListener');
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should call add event listener with scroll', () => {
    renderHook(() => useOptimizelyScrollDepth());

    expect(addEventListenerSpy).toHaveBeenCalledWith(
      'scroll',
      expect.any(Function),
      { passive: true },
    );
  });

  it('should call remove event listener with scroll', () => {
    renderHook(() => useOptimizelyScrollDepth());

    cleanup();
    expect(removeEventListenerSpy).toHaveBeenCalledWith(
      'scroll',
      expect.any(Function),
    );
  });

  describe('animation frame throttling', () => {
    let rafCallbacks: FrameRequestCallback[];
    let requestAnimationFrameSpy: jest.SpyInstance;
    let cancelAnimationFrameSpy: jest.SpyInstance;
    const scrollGeometryProperties = [
      'scrollTop',
      'scrollHeight',
      'clientHeight',
    ] as const;
    let originalScrollGeometryDescriptors: Partial<
      Record<(typeof scrollGeometryProperties)[number], PropertyDescriptor>
    >;

    const flushAnimationFrame = () => {
      const callback = rafCallbacks.shift();
      act(() => {
        callback?.(0);
      });
    };

    beforeEach(() => {
      rafCallbacks = [];
      originalScrollGeometryDescriptors = Object.fromEntries(
        scrollGeometryProperties.map(property => [
          property,
          Object.getOwnPropertyDescriptor(document.documentElement, property),
        ]),
      );
      requestAnimationFrameSpy = jest
        .spyOn(window, 'requestAnimationFrame')
        .mockImplementation((callback: FrameRequestCallback) => {
          rafCallbacks.push(callback);
          return rafCallbacks.length;
        });
      cancelAnimationFrameSpy = jest
        .spyOn(window, 'cancelAnimationFrame')
        .mockImplementation(() => undefined);
    });

    afterEach(() => {
      scrollGeometryProperties.forEach(property => {
        const descriptor = originalScrollGeometryDescriptors[property];
        if (descriptor) {
          Object.defineProperty(document.documentElement, property, descriptor);
        } else {
          Reflect.deleteProperty(document.documentElement, property);
        }
      });
    });

    it('calculates and updates scroll depth once per animation frame regardless of how many scroll events fire first', () => {
      renderHook(() => useOptimizelyScrollDepth(), { wrapper });
      const scrollListener = addEventListenerSpy.mock.calls.find(
        ([event]) => event === 'scroll',
      )?.[1] as EventListener;

      act(() => {
        scrollListener(new Event('scroll'));
        scrollListener(new Event('scroll'));
        scrollListener(new Event('scroll'));
      });

      expect(requestAnimationFrameSpy).toHaveBeenCalledTimes(1);

      const scrollTop = jest.fn(() => 25);
      const scrollHeight = jest.fn(() => 200);
      const clientHeight = jest.fn(() => 100);
      Object.defineProperties(document.documentElement, {
        scrollTop: { configurable: true, get: scrollTop },
        scrollHeight: { configurable: true, get: scrollHeight },
        clientHeight: { configurable: true, get: clientHeight },
      });

      flushAnimationFrame();

      expect(optimizelyMock.track).toHaveBeenCalledWith('scroll25');
      expect(scrollTop).toHaveBeenCalledTimes(1);
      expect(scrollHeight).toHaveBeenCalledTimes(1);
      expect(clientHeight).toHaveBeenCalledTimes(1);

      act(() => {
        scrollListener(new Event('scroll'));
      });

      expect(requestAnimationFrameSpy).toHaveBeenCalledTimes(2);
    });

    it('cancels a pending animation frame on unmount', () => {
      const { unmount } = renderHook(() => useOptimizelyScrollDepth(), {
        wrapper,
      });
      const scrollListener = addEventListenerSpy.mock.calls.find(
        ([event]) => event === 'scroll',
      )?.[1] as EventListener;

      act(() => {
        scrollListener(new Event('scroll'));
      });

      expect(requestAnimationFrameSpy).toHaveBeenCalledTimes(1);

      unmount();

      expect(cancelAnimationFrameSpy).toHaveBeenCalledTimes(1);
    });

    it('does not cancel an animation frame on unmount when none is pending', () => {
      const { unmount } = renderHook(() => useOptimizelyScrollDepth(), {
        wrapper,
      });

      unmount();

      expect(cancelAnimationFrameSpy).not.toHaveBeenCalled();
    });

    it('tracks actual scroll events only once across StrictMode effect replay', () => {
      jest
        .spyOn(document.documentElement, 'scrollHeight', 'get')
        .mockReturnValue(1000);
      jest
        .spyOn(document.documentElement, 'clientHeight', 'get')
        .mockReturnValue(500);
      jest
        .spyOn(document.documentElement, 'scrollTop', 'get')
        .mockReturnValue(500);

      renderHook(() => useOptimizelyScrollDepth(), {
        wrapper: ({ children }) => (
          <StrictMode>{wrapper({ children })}</StrictMode>
        ),
      });

      fireEvent.scroll(document);
      flushAnimationFrame();
      fireEvent.scroll(document);
      flushAnimationFrame();

      expect(optimizelyMock.track.mock.calls).toEqual([
        ['scroll25'],
        ['scroll50'],
        ['scroll75'],
        ['scroll100'],
      ]);
    });
  });

  it('keeps one scroll listener across depth updates and removes it on unmount', () => {
    const { result, rerender, unmount } = renderHook(
      () => useOptimizelyScrollDepth(),
      { wrapper },
    );
    const scrollListener = addEventListenerSpy.mock.calls.find(
      ([event]) => event === 'scroll',
    )?.[1];

    [25, 50, 75, 100, 0, 100].forEach(depth => {
      act(() => {
        result.current.setScrollDepth(depth);
      });
    });
    rerender();

    expect(
      addEventListenerSpy.mock.calls.filter(([event]) => event === 'scroll'),
    ).toHaveLength(1);
    expect(optimizelyMock.track.mock.calls).toEqual([
      ['scroll25'],
      ['scroll50'],
      ['scroll75'],
      ['scroll100'],
    ]);

    unmount();

    expect(removeEventListenerSpy).toHaveBeenCalledWith(
      'scroll',
      scrollListener,
    );
  });

  it('does not retrack previously reported thresholds when the client changes', () => {
    let client: Partial<ReactSDKClient> = optimizelyMock;
    const { result, rerender } = renderHook(() => useOptimizelyScrollDepth(), {
      wrapper: ({ children }) => wrapper({ children, mockOptimizely: client }),
    });
    act(() => result.current.setScrollDepth(100));

    const nextClient = { ...optimizelyMock, track: jest.fn() };
    client = nextClient;
    rerender();
    act(() => result.current.setScrollDepth(50));
    act(() => result.current.setScrollDepth(100));

    expect(optimizelyMock.track).toHaveBeenCalledTimes(4);
    expect(nextClient.track).not.toHaveBeenCalled();
  });

  it('should fire event when scroll depth reaches 25% threshold', () => {
    const { result } = renderHook(() => useOptimizelyScrollDepth(), {
      wrapper,
    });

    act(() => {
      result.current.setScrollDepth(25);
    });

    expect(optimizelyMock.track).toHaveBeenCalledTimes(1);
    expect(optimizelyMock.track).toHaveBeenCalledWith('scroll25');
  });

  it('should only fire event once when scroll depth reaches 25% threshold multiple times.', () => {
    const { result } = renderHook(() => useOptimizelyScrollDepth(), {
      wrapper,
    });

    act(() => {
      result.current.setScrollDepth(25);
      result.current.setScrollDepth(10);
      result.current.setScrollDepth(25);
    });

    expect(optimizelyMock.track).toHaveBeenCalledTimes(1);
  });

  it('should fire event when scroll depth reaches 50% threshold and lower thresholds', () => {
    const { result } = renderHook(() => useOptimizelyScrollDepth(), {
      wrapper,
    });

    act(() => {
      result.current.setScrollDepth(50);
    });

    expect(optimizelyMock.track).toHaveBeenCalledTimes(2);
    expect(optimizelyMock.track).toHaveBeenLastCalledWith('scroll50');
  });

  it('should only fire event once when scroll depth reaches 50% threshold multiple times.', () => {
    const { result } = renderHook(() => useOptimizelyScrollDepth(), {
      wrapper,
    });

    act(() => {
      result.current.setScrollDepth(50);
      result.current.setScrollDepth(45);
      result.current.setScrollDepth(50);
    });

    expect(optimizelyMock.track).toHaveBeenCalledTimes(2);
  });

  it('should fire event when scroll depth reaches 75% threshold and lower thresholds', () => {
    const { result } = renderHook(() => useOptimizelyScrollDepth(), {
      wrapper,
    });

    act(() => {
      result.current.setScrollDepth(75);
    });

    expect(optimizelyMock.track).toHaveBeenCalledTimes(3);
    expect(optimizelyMock.track).toHaveBeenLastCalledWith('scroll75');
  });

  it('should only fire event once when scroll depth reaches 75% threshold multiple times.', () => {
    const { result } = renderHook(() => useOptimizelyScrollDepth(), {
      wrapper,
    });

    act(() => {
      result.current.setScrollDepth(75);
      result.current.setScrollDepth(70);
      result.current.setScrollDepth(75);
    });

    expect(optimizelyMock.track).toHaveBeenCalledTimes(3);
  });

  it('should fire event when scroll depth reaches 100% threshold and lower thresholds', () => {
    const { result } = renderHook(() => useOptimizelyScrollDepth(), {
      wrapper,
    });

    act(() => {
      result.current.setScrollDepth(100);
    });

    expect(optimizelyMock.track).toHaveBeenCalledTimes(4);
    expect(optimizelyMock.track).toHaveBeenLastCalledWith('scroll100');
  });

  it('should only fire event once when scroll depth reaches 100% threshold multiple times.', () => {
    const { result } = renderHook(() => useOptimizelyScrollDepth(), {
      wrapper,
    });

    act(() => {
      result.current.setScrollDepth(100);
      result.current.setScrollDepth(90);
      result.current.setScrollDepth(100);
    });

    expect(optimizelyMock.track).toHaveBeenCalledTimes(4);
  });
});
