import { PropsWithChildren } from 'react';
import { renderHook, waitFor, act } from '@testing-library/react';
import {
  OptimizelyContextProvider,
  ReactSDKClient,
} from '@optimizely/react-sdk';
import useClientSide from '.';

describe('useOptimizelyVariation - useClientSide', () => {
  let optimizely: ReactSDKClient;
  let decide: jest.Mock;
  let timeout: number | undefined;

  const wrapper = ({ children }: PropsWithChildren) => (
    <OptimizelyContextProvider
      value={{ optimizely, isServerSide: false, timeout }}
    >
      {children}
    </OptimizelyContextProvider>
  );

  beforeEach(() => {
    // A fresh client per test, so decisions aren't shared between tests.
    decide = jest.fn(() => ({ variationKey: 'control' }));
    timeout = undefined;
    optimizely = {
      onReady: jest.fn(() => Promise.resolve({ success: true })),
      decide,
    } as unknown as ReactSDKClient;
  });

  it('returns the variation once the client is ready', async () => {
    const { result } = renderHook(() => useClientSide('my_experiment', true), {
      wrapper,
    });

    await waitFor(() => expect(result.current).toBe('control'));
    expect(decide).toHaveBeenCalledWith('my_experiment');
  });

  it("waits no longer than the provider's timeout", async () => {
    timeout = 1000;

    const { result } = renderHook(() => useClientSide('my_experiment', true), {
      wrapper,
    });

    await waitFor(() => expect(result.current).toBe('control'));
    expect(optimizely.onReady).toHaveBeenCalledWith({ timeout: 1000 });
  });

  it('does not decide while disabled', async () => {
    const { result } = renderHook(() => useClientSide('my_experiment', false), {
      wrapper,
    });

    await act(() => Promise.resolve());

    expect(decide).not.toHaveBeenCalled();
    expect(result.current).toBeNull();
  });

  it('decides once for several hooks with the same name', async () => {
    const { result } = renderHook(
      () => [
        useClientSide('my_experiment', true),
        useClientSide('my_experiment', true),
      ],
      { wrapper },
    );

    await waitFor(() => expect(result.current).toEqual(['control', 'control']));
    expect(decide).toHaveBeenCalledTimes(1);
  });

  it('returns null when the client fails to become ready', async () => {
    (optimizely.onReady as jest.Mock).mockResolvedValueOnce({ success: false });

    const { result } = renderHook(() => useClientSide('my_experiment', true), {
      wrapper,
    });

    await act(() => Promise.resolve());

    expect(decide).not.toHaveBeenCalled();
    expect(result.current).toBeNull();
  });
});
