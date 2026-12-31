/* eslint-disable no-console */

import { createContext, PropsWithChildren, ReactNode } from 'react';
import { OptimizelyProvider, ReactSDKClient } from '@optimizely/react-sdk';
import {
  render,
  renderHook,
  act,
  waitFor,
} from '#app/components/react-testing-library-with-providers';
import { EventTrackingContextProvider } from '#contexts/EventTrackingContext';
import { RequestContextProvider } from '#contexts/RequestContext';
import { ToggleContextProvider } from '#contexts/ToggleContext';
import { STORY_PAGE } from '#app/routes/utils/pageTypes';
import { ATIData } from '#app/components/ATIAnalytics/types';
import { Toggles } from '#app/models/types/global';
import { ExperimentProvider } from '#app/contexts/ExperimentContext';
import { ServiceContextProvider } from '../../contexts/ServiceContext';
import useViewTracker from '.';
import fixtureData from './fixtureData.json';
import dispatchViewabilityEvent from '../../components/ATIAnalytics/resonance/dispatchResonanceEvent';
import buildResonanceEventConfig from '../../components/ATIAnalytics/resonance/buildResonanceEventConfig';

let mockServiceContextValue = {
  atiAnalyticsProducerId: '70',
  atiAnalyticsProducerName: 'PIDGIN',
  service: 'pidgin',
};

jest.mock('../../contexts/ServiceContext', () => {
  const serviceContext = createContext({
    atiAnalyticsProducerId: '70',
    atiAnalyticsProducerName: 'PIDGIN',
    service: 'pidgin',
  });

  return {
    __esModule: true,
    ServiceContext: serviceContext,
    ServiceContextProvider: ({ children }: PropsWithChildren) => (
      <serviceContext.Provider value={mockServiceContextValue}>
        {children}
      </serviceContext.Provider>
    ),
  };
});

process.env.SIMORGH_ATI_BASE_URL = 'https://logws1363.ati-host.net?';

const observers = new Map();

const IntersectionObserver = jest.fn(cb => {
  const item = {
    callback: cb,
    elements: new Set(),
  };

  const instance = {
    observe: jest.fn(element => {
      item.elements.add(element);
    }),
    disconnect: jest.fn(() => {
      item.elements.clear();
    }),
  };

  observers.set(instance, item);

  return instance;
});

const getObserverInstance = (element: HTMLElement) => {
  try {
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore - Required for testing purposes. Using @ts-expect-error causes github actions to fail.
    const [instance] = Array.from(observers).find(([, item]) =>
      item.elements.has(element),
    );

    return instance;
  } catch (e) {
    throw new Error('Failed to find IntersectionObserver for element.');
  }
};

const triggerIntersection = ({
  changes,
  observer,
}: {
  changes: Partial<IntersectionObserverEntry>[];
  observer: IntersectionObserver;
}) => {
  const item = observers.get(observer);

  item.callback(changes);
};

const { error } = console;

jest.mock('#app/lib/utilities/getUUID', () =>
  jest.fn().mockImplementation(() => '12345678-abcd-1fed-0123-a1b2c3d4e5f6'),
);

jest.mock(
  '../../components/ATIAnalytics/resonance/dispatchResonanceEvent',
  () => jest.fn(),
);
jest.mock(
  '../../components/ATIAnalytics/resonance/buildResonanceEventConfig',
  () => jest.fn(config => ({ mockedResonanceConfig: config })),
);

const {
  metadata: { atiAnalytics },
} = fixtureData;

beforeEach(() => {
  jest.clearAllMocks();
  jest.useFakeTimers();
  console.error = jest.fn();

  // @ts-expect-error mocking required for tests
  global.IntersectionObserver = IntersectionObserver;

  mockServiceContextValue = {
    atiAnalyticsProducerId: '70',
    atiAnalyticsProducerName: 'PIDGIN',
    service: 'pidgin',
  };
});

afterEach(() => {
  jest.runOnlyPendingTimers();
  jest.useRealTimers();
  console.error = error;
  observers.clear();
});

const defaultToggles = {
  eventTracking: {
    enabled: true,
  },
};

const defaultOptimizely = {
  track: jest.fn(),
  user: { attributes: { foo: 'bar' }, id: 'test' },
} as unknown as ReactSDKClient;

const reverbMock = {
  isReady: jest.fn(),
  initialise: jest.fn(() => Promise.resolve()),
  viewEvent: jest.fn(),
  userActionEvent: jest.fn(),
};

// eslint-disable-next-line no-underscore-dangle
window.__reverb = {
  __reverbLoadedPromise: Promise.resolve(reverbMock),
};

const wrapper = ({
  atiData,
  children,
  toggles = defaultToggles,
  mockOptimizely = defaultOptimizely,
}: {
  atiData?: ATIData;
  children?: ReactNode | null;
  toggles?: Toggles;
  mockOptimizely?: ReactSDKClient;
}) => (
  <OptimizelyProvider optimizely={mockOptimizely} isServerSide>
    <RequestContextProvider
      bbcOrigin="https://www.test.bbc.com"
      pageType={STORY_PAGE}
      isAmp={false}
      service="pidgin"
      pathname="/pidgin/tori-51745682"
    >
      <ServiceContextProvider service="pidgin">
        <ToggleContextProvider toggles={toggles}>
          <EventTrackingContextProvider atiData={atiData}>
            {children}
          </EventTrackingContextProvider>
        </ToggleContextProvider>
      </ServiceContextProvider>
    </RequestContextProvider>
  </OptimizelyProvider>
);

describe('useViewTracker', () => {
  describe('Expected use', () => {
    const trackingData = {
      componentName: 'most-read',
      format: 'CHD=promo::2',
      url: 'http://www.bbc.com/pidgin/tori-51745682',
    };

    describe('Optimizely', () => {
      it('should send event to Optimizely when element is 50% or more in view for more than 1 second and optimizely object exists', async () => {
        const { result } = renderHook(
          () =>
            useViewTracker({
              ...trackingData,
              sendOptimizelyEvents: true,
              experimentName: 'dummy_experiment',
              experimentVariant: 'variation_a',
            }),
          {
            wrapper: props => wrapper({ ...props, atiData: atiAnalytics }),
          },
        );
        const element = document.createElement('div');

        await result.current.ref(element);

        const observerInstance = getObserverInstance(element);

        act(() => {
          triggerIntersection({
            changes: [{ isIntersecting: true }],
            observer: observerInstance,
          });
        });

        act(() => {
          jest.advanceTimersByTime(1100);
        });

        const [[, options]] = (global.IntersectionObserver as jest.Mock).mock
          .calls;

        expect(global.IntersectionObserver).toHaveBeenCalledTimes(1);
        expect(options).toEqual({ threshold: [0.5] });
        expect(defaultOptimizely.track).toHaveBeenCalledTimes(1);
        expect(defaultOptimizely.track).toHaveBeenCalledWith(
          'most-read-views',
          defaultOptimizely.user.id,
          defaultOptimizely.user.attributes,
        );
      });

      it('should not send event to Optimizely when element is 50% or more in view for more than 1 second and optimizely object is undefined', async () => {
        const mockOptimizelyTrack = jest.fn();
        const mockOptimizely = undefined;

        const { result } = renderHook(
          () =>
            useViewTracker({
              ...trackingData,
              // @ts-expect-error partial data for tests
              ...mockOptimizely,
            }),
          {
            wrapper,
            initialProps: {},
          },
        );
        const element = document.createElement('div');

        await result.current.ref(element);

        const observerInstance = getObserverInstance(element);

        act(() => {
          triggerIntersection({
            changes: [{ isIntersecting: true }],
            observer: observerInstance,
          });
        });

        act(() => {
          jest.advanceTimersByTime(1100);
        });

        const [[, options]] = (global.IntersectionObserver as jest.Mock).mock
          .calls;

        expect(global.IntersectionObserver).toHaveBeenCalledTimes(1);
        expect(options).toEqual({ threshold: [0.5] });
        expect(mockOptimizelyTrack).toHaveBeenCalledTimes(0);
      });
    });

    describe('View tracking - Reverb', () => {
      it('requires the configured duration continuously in view before sending a view', async () => {
        const { result } = renderHook(
          () => useViewTracker(trackingData, 5000),
          {
            wrapper: props => wrapper({ ...props, atiData: atiAnalytics }),
          },
        );
        const element = document.createElement('div');
        await result.current.ref(element);
        const observer = getObserverInstance(element);

        act(() => {
          triggerIntersection({
            changes: [{ isIntersecting: true, intersectionRatio: 1 }],
            observer,
          });
        });
        act(() => {
          jest.advanceTimersByTime(4999);
        });
        expect(reverbMock.userActionEvent).not.toHaveBeenCalled();

        act(() => {
          triggerIntersection({
            changes: [{ isIntersecting: true, intersectionRatio: 0.25 }],
            observer,
          });
        });
        act(() => {
          jest.advanceTimersByTime(5000);
        });
        expect(reverbMock.userActionEvent).not.toHaveBeenCalled();

        act(() => {
          triggerIntersection({
            changes: [{ isIntersecting: true, intersectionRatio: 0.5 }],
            observer,
          });
        });
        await act(async () => {
          jest.advanceTimersByTime(5000);
        });
        expect(reverbMock.userActionEvent).toHaveBeenCalledTimes(1);
      });

      it('uses the latest batched visibility and restarts the timer after an intervening exit', async () => {
        const { result } = renderHook(
          () => useViewTracker(trackingData, 5000),
          { wrapper: props => wrapper({ ...props, atiData: atiAnalytics }) },
        );
        const element = document.createElement('div');
        await result.current.ref(element);
        const observer = getObserverInstance(element);
        const entry = (intersectionRatio: number) => ({
          target: element,
          isIntersecting: true,
          intersectionRatio,
        });

        act(() => {
          triggerIntersection({ changes: [entry(0.75)], observer });
        });
        act(() => {
          jest.advanceTimersByTime(4000);
          triggerIntersection({
            changes: [entry(0.75), entry(0.25)],
            observer,
          });
        });
        act(() => {
          jest.advanceTimersByTime(5000);
        });
        expect(reverbMock.userActionEvent).not.toHaveBeenCalled();

        act(() => {
          triggerIntersection({ changes: [entry(0.75)], observer });
        });
        act(() => {
          jest.advanceTimersByTime(4000);
          triggerIntersection({
            changes: [entry(0.25), entry(0.75)],
            observer,
          });
        });
        act(() => {
          jest.advanceTimersByTime(4999);
        });
        expect(reverbMock.userActionEvent).not.toHaveBeenCalled();
        await act(async () => {
          jest.advanceTimersByTime(1);
        });
        expect(reverbMock.userActionEvent).toHaveBeenCalledTimes(1);
      });

      it('should return a function that can be assigned to an element to observe for intersections', async () => {
        const { result } = renderHook(() => useViewTracker(trackingData), {
          wrapper,
        });
        const element = document.createElement('div');

        await result.current.ref(element);

        const { observe } = getObserverInstance(element);

        expect(observe).toHaveBeenCalledWith(element);
      });

      it('should keep the observer connected on mount and reconnect it when the tracking key changes', async () => {
        const TrackedElement = ({
          viewTrackerKey,
        }: {
          viewTrackerKey: string;
        }) => {
          const { ref } = useViewTracker({ ...trackingData, viewTrackerKey });

          return <div data-testid="tracked-element" ref={ref} />;
        };

        const renderTrackedElement = (viewTrackerKey: string) => (
          <OptimizelyProvider optimizely={defaultOptimizely} isServerSide>
            {wrapper({
              children: <TrackedElement viewTrackerKey={viewTrackerKey} />,
            })}
          </OptimizelyProvider>
        );
        const { getByTestId, rerender } = render(renderTrackedElement('first'));
        const element = getByTestId('tracked-element');
        await waitFor(() =>
          expect(() => getObserverInstance(element)).not.toThrow(),
        );
        const firstObserver = getObserverInstance(element);

        expect(firstObserver.disconnect).not.toHaveBeenCalled();

        await act(async () => {
          rerender(renderTrackedElement('second'));
          await Promise.resolve();
          await Promise.resolve();
        });

        await waitFor(() =>
          expect(() => getObserverInstance(element)).not.toThrow(),
        );
        const nextObserver = getObserverInstance(element);

        expect(firstObserver.disconnect).toHaveBeenCalled();
        expect(nextObserver).not.toBe(firstObserver);
        expect(nextObserver.observe).toHaveBeenCalledWith(element);
        expect(nextObserver.disconnect).not.toHaveBeenCalled();
      });

      describe('when experiment attribution changes', () => {
        const TrackedElement = ({
          experimentVariant,
        }: {
          experimentVariant?: string | null;
        }) => {
          const { ref } = useViewTracker({
            ...trackingData,
            experimentVariant,
          });

          return <div data-testid="tracked-element" ref={ref} />;
        };

        const renderTracked = (element: ReactNode) => (
          <OptimizelyProvider optimizely={defaultOptimizely} isServerSide>
            {wrapper({ children: element, atiData: atiAnalytics })}
          </OptimizelyProvider>
        );

        const completeView = async (element: HTMLElement) => {
          act(() => {
            triggerIntersection({
              changes: [{ isIntersecting: true }],
              observer: getObserverInstance(element),
            });
          });

          await act(() => {
            jest.advanceTimersByTime(1100);
          });
        };

        const reconnectsAfter = async (first: ReactNode, second: ReactNode) => {
          const { getByTestId, rerender } = render(renderTracked(first));
          const element = getByTestId('tracked-element');
          await waitFor(() =>
            expect(() => getObserverInstance(element)).not.toThrow(),
          );
          const firstObserver = getObserverInstance(element);

          await act(async () => {
            rerender(renderTracked(second));
            await Promise.resolve();
            await Promise.resolve();
          });

          return { firstObserver, nextObserver: getObserverInstance(element) };
        };

        it('sends an attributed view when an <Experiment> activates after the view was sent', async () => {
          const experiment = (variant: string | null) => (
            <ExperimentProvider
              experimentName="my_experiment"
              experimentVariant={variant}
            >
              <TrackedElement />
            </ExperimentProvider>
          );

          const { getByTestId, rerender } = render(
            renderTracked(experiment(null)),
          );
          const element = getByTestId('tracked-element');
          await waitFor(() =>
            expect(() => getObserverInstance(element)).not.toThrow(),
          );

          await completeView(element);

          expect(reverbMock.userActionEvent).toHaveBeenCalledTimes(1);
          expect(defaultOptimizely.track).not.toHaveBeenCalled();

          await act(async () => {
            rerender(renderTracked(experiment('variant')));
            await Promise.resolve();
            await Promise.resolve();
          });

          await completeView(element);

          expect(reverbMock.userActionEvent).toHaveBeenCalledTimes(2);
          expect(
            JSON.stringify(reverbMock.userActionEvent.mock.calls[1]),
          ).toContain('optimizely.my_experiment.variant');
          expect(defaultOptimizely.track).toHaveBeenCalledTimes(1);
          expect(defaultOptimizely.track).toHaveBeenCalledWith(
            'most-read-views',
            defaultOptimizely.user.id,
            defaultOptimizely.user.attributes,
          );
        });

        it('does not re-arm the tracker when experiment details passed in change', async () => {
          const { firstObserver, nextObserver } = await reconnectsAfter(
            <TrackedElement experimentVariant={null} />,
            <TrackedElement experimentVariant="variant" />,
          );

          expect(firstObserver.disconnect).not.toHaveBeenCalled();
          expect(nextObserver).toBe(firstObserver);
        });
      });

      it('should not send event to ATI when element is not in view', async () => {
        const { result } = renderHook(() => useViewTracker(trackingData), {
          wrapper,
        });
        const element = document.createElement('div');

        await result.current.ref(element);

        const observerInstance = getObserverInstance(element);

        act(() => {
          triggerIntersection({
            changes: [{ isIntersecting: false }],
            observer: observerInstance,
          });
        });

        act(() => {
          jest.advanceTimersByTime(1100);
        });

        expect(reverbMock.userActionEvent).not.toHaveBeenCalled();
      });

      it('should skip initialising IntersectionObserver when eventTracking toggle is disabled', async () => {
        const { result } = renderHook(() => useViewTracker(trackingData), {
          wrapper: props =>
            wrapper({
              ...props,
              toggles: { eventTracking: { enabled: false } },
            }),
        });
        const element = document.createElement('div');

        await result.current.ref(element);

        try {
          getObserverInstance(element);

          throw new Error('IntersectionObserver was initialised.');
        } catch (err) {
          const { message } = err as Error;
          expect(message).toEqual(
            'Failed to find IntersectionObserver for element.',
          );
        }

        expect(global.IntersectionObserver).not.toHaveBeenCalled();
        expect(reverbMock.userActionEvent).not.toHaveBeenCalled();
      });

      it('should skip initialising IntersectionObserver when ref is not assigned to element', async () => {
        renderHook(() => useViewTracker(trackingData), {
          wrapper,
          initialProps: {
            toggles: {
              eventTracking: {
                enabled: true,
              },
            },
          },
        });

        expect(global.IntersectionObserver).not.toHaveBeenCalled();
        expect(reverbMock.userActionEvent).not.toHaveBeenCalled();
      });

      it('should use componentName property if provided in eventTrackingData object', async () => {
        const { result } = renderHook(
          () =>
            useViewTracker({
              ...trackingData,
              experimentName: 'dummy_experiment',
              experimentVariant: 'variation_a',
              sendOptimizelyEvents: true,
            }),
          {
            wrapper: props => wrapper({ ...props, atiData: atiAnalytics }),
          },
        );
        const element = document.createElement('div');

        await result.current.ref(element);

        const observerInstance = getObserverInstance(element);

        act(() => {
          triggerIntersection({
            changes: [{ isIntersecting: true }],
            observer: observerInstance,
          });
        });

        act(() => {
          jest.advanceTimersByTime(1100);
        });

        const [[, options]] = (global.IntersectionObserver as jest.Mock).mock
          .calls;

        expect(global.IntersectionObserver).toHaveBeenCalledTimes(1);
        expect(options).toEqual({ threshold: [0.5] });
        expect(defaultOptimizely.track).toHaveBeenCalledTimes(1);
        expect(defaultOptimizely.track).toHaveBeenCalledWith(
          'most-read-views',
          defaultOptimizely.user.id,
          { foo: 'bar' },
        );
      });

      it.each([
        {
          title: 'For no user defined threshold',
          threshold: undefined,
          expected: 0.5,
        },
        {
          title: 'For a user defined threshold of 0.8',
          threshold: 0.8,
          expected: 0.8,
        },
      ])(
        'should send event to ATI and return correct tracking url when element is $expected or more in view for more than 1 second - $title',
        async ({ threshold, expected }) => {
          const { result } = renderHook(
            () =>
              useViewTracker({
                ...trackingData,
                viewThreshold: threshold,
              }),
            {
              wrapper: props => wrapper({ ...props, atiData: atiAnalytics }),
            },
          );
          const element = document.createElement('div');

          await result.current.ref(element);

          const observerInstance = getObserverInstance(element);

          act(() => {
            triggerIntersection({
              changes: [{ isIntersecting: true }],
              observer: observerInstance,
            });
          });

          await act(() => {
            jest.advanceTimersByTime(1100);
          });

          const [[, options]] = (global.IntersectionObserver as jest.Mock).mock
            .calls;

          expect(global.IntersectionObserver).toHaveBeenCalledTimes(1);
          expect(options).toEqual({ threshold: [expected] });
          expect(reverbMock.userActionEvent).toHaveBeenCalledTimes(1);
          expect(reverbMock.userActionEvent).toHaveBeenCalledWith(
            'viewability',
            '',
            {
              event: { action: 'view', category: 'viewability' },
              group: {
                name: 'article-sty',
                type: 'most-read',
              },
              item: {
                link: 'http://www.bbc.com/pidgin/tori-51745682',
                name: 'most-read',
              },
            },
            undefined,
            undefined,
            false,
          );
        },
      );

      it('should only send one view event when mutiple elements are viewed', async () => {
        const { result } = renderHook(() => useViewTracker(trackingData), {
          wrapper: props => wrapper({ ...props, atiData: atiAnalytics }),
        });
        const elementA = document.createElement('div');
        const elementB = document.createElement('div');

        await result.current.ref(elementA);
        await result.current.ref(elementB);

        const observerInstanceA = getObserverInstance(elementA);
        const observerInstanceB = getObserverInstance(elementB);

        act(() => {
          triggerIntersection({
            changes: [{ isIntersecting: true }],
            observer: observerInstanceA,
          });
          triggerIntersection({
            changes: [{ isIntersecting: true }],
            observer: observerInstanceB,
          });
        });

        await act(() => {
          jest.advanceTimersByTime(1100);
        });

        expect(reverbMock.userActionEvent).toHaveBeenCalledTimes(1);
      });

      it('should send one view event for multiple observed elements when at least one of them is in view', async () => {
        const { result } = renderHook(() => useViewTracker(trackingData), {
          wrapper: props => wrapper({ ...props, atiData: atiAnalytics }),
        });
        const element = document.createElement('div');

        await result.current.ref(element);

        const observerInstance = getObserverInstance(element);

        act(() => {
          triggerIntersection({
            changes: [{ isIntersecting: true }, { isIntersecting: false }],
            observer: observerInstance,
          });
        });

        await act(() => {
          jest.advanceTimersByTime(1100);
        });

        expect(reverbMock.userActionEvent).toHaveBeenCalledTimes(1);
      });

      it('should send multiple view events for multiple hook instances', async () => {
        const { result: resultA } = renderHook(
          () => useViewTracker(trackingData),
          {
            wrapper: props => wrapper({ ...props, atiData: atiAnalytics }),
          },
        );
        const { result: resultB } = renderHook(
          () => useViewTracker(trackingData),
          {
            wrapper: props => wrapper({ ...props, atiData: atiAnalytics }),
          },
        );
        const elementA = document.createElement('div');
        const elementB = document.createElement('div');

        await resultA.current.ref(elementA);
        await resultB.current.ref(elementB);

        const observerInstanceA = getObserverInstance(elementA);
        const observerInstanceB = getObserverInstance(elementB);

        act(() => {
          triggerIntersection({
            changes: [{ isIntersecting: true }],
            observer: observerInstanceA,
          });
          triggerIntersection({
            changes: [{ isIntersecting: true }],
            observer: observerInstanceB,
          });
        });

        await act(() => {
          jest.advanceTimersByTime(1100);
        });

        expect(reverbMock.userActionEvent).toHaveBeenCalledTimes(2);
      });

      it('should disconnect IntersectionObserver after event is sent', async () => {
        const { result } = renderHook(() => useViewTracker(trackingData), {
          wrapper: props => wrapper({ ...props, atiData: atiAnalytics }),
        });

        const element = document.createElement('div');

        await result.current.ref(element);

        const observerInstance = getObserverInstance(element);
        const { disconnect } = observerInstance;

        act(() => {
          triggerIntersection({
            changes: [{ isIntersecting: true }],
            observer: observerInstance,
          });
        });

        act(() => {
          jest.advanceTimersByTime(1100);
        });

        expect(disconnect).toHaveBeenCalledTimes(1);
      });

      it('should not disconnect IntersectionObserver before event is sent', async () => {
        const { result } = renderHook(() => useViewTracker(trackingData), {
          wrapper,
          initialProps: {},
        });
        const element = document.createElement('div');

        await result.current.ref(element);

        const observerInstance = getObserverInstance(element);
        const { disconnect } = observerInstance;

        act(() => {
          triggerIntersection({
            changes: [{ isIntersecting: true }],
            observer: observerInstance,
          });
        });

        act(() => {
          jest.advanceTimersByTime(900);
        });

        expect(disconnect).toHaveBeenCalledTimes(0);
      });

      it('should not send event to ATI when element is in view for less than 1 second', async () => {
        const { result } = renderHook(() => useViewTracker(trackingData), {
          wrapper,
          initialProps: {},
        });

        const element = document.createElement('div');

        await result.current.ref(element);

        const observerInstance = getObserverInstance(element);

        act(() => {
          // scroll element into view
          triggerIntersection({
            changes: [{ isIntersecting: true }],
            observer: observerInstance,
          });
        });

        act(() => {
          jest.advanceTimersByTime(900);
        });

        act(() => {
          // scroll element out of view
          triggerIntersection({
            changes: [{ isIntersecting: false }],
            observer: observerInstance,
          });
        });

        act(() => {
          jest.advanceTimersByTime(1100);
        });

        expect(reverbMock.userActionEvent).not.toHaveBeenCalled();
      });

      it('should not send event to ATI more than once when element is scrolled in and out of view', async () => {
        const { result } = renderHook(() => useViewTracker(trackingData), {
          wrapper: props => wrapper({ ...props, atiData: atiAnalytics }),
        });
        const element = document.createElement('div');

        await result.current.ref(element);

        const observerInstance = getObserverInstance(element);

        act(() => {
          // scroll element into view
          triggerIntersection({
            changes: [{ isIntersecting: true }],
            observer: observerInstance,
          });
        });

        act(() => {
          jest.advanceTimersByTime(1100);
        });

        act(() => {
          // scroll element out of view
          triggerIntersection({
            changes: [{ isIntersecting: false }],
            observer: observerInstance,
          });
        });

        act(() => {
          // scroll element into view again
          triggerIntersection({
            changes: [{ isIntersecting: true }],
            observer: observerInstance,
          });
        });

        await act(() => {
          jest.advanceTimersByTime(1100);
        });

        expect(reverbMock.userActionEvent).toHaveBeenCalledTimes(1);
        expect(reverbMock.userActionEvent).toHaveBeenCalledWith(
          'viewability',
          '',
          {
            event: { action: 'view', category: 'viewability' },
            group: {
              name: 'article-sty',
              type: 'most-read',
            },
            item: {
              link: 'http://www.bbc.com/pidgin/tori-51745682',
              name: 'most-read',
            },
          },
          undefined,
          undefined,
          false,
        );
      });

      it('should be able to override the campaignID that is sent to ATI', async () => {
        const { result } = renderHook(
          () =>
            useViewTracker({ ...trackingData, campaignID: 'custom-campaign' }),
          {
            wrapper: props => wrapper({ ...props, atiData: atiAnalytics }),
          },
        );
        const element = document.createElement('div');

        await result.current.ref(element);

        const observerInstance = getObserverInstance(element);

        act(() => {
          triggerIntersection({
            changes: [{ isIntersecting: true }],
            observer: observerInstance,
          });
        });

        await act(() => {
          jest.advanceTimersByTime(1100);
        });

        expect(reverbMock.userActionEvent).toHaveBeenCalledTimes(1);
        expect(reverbMock.userActionEvent).toHaveBeenCalledWith(
          'viewability',
          '',
          {
            event: { action: 'view', category: 'viewability' },
            group: {
              name: 'custom-campaign',
              type: 'most-read',
            },
            item: {
              link: 'http://www.bbc.com/pidgin/tori-51745682',
              name: 'most-read',
            },
          },
          undefined,
          undefined,
          false,
        );
      });

      describe('Viewability Model', () => {
        it.each([
          {
            title: 'should trigger a beacon for a view event',
            eventTrackingData: { ...trackingData },
            expectedItemEvent: {
              link: 'http://www.bbc.com/pidgin/tori-51745682',
              name: 'most-read',
            },
            expectedGroupEvent: {
              name: 'article-sty',
              type: 'most-read',
            },
          },
          {
            title: 'should trigger a beacon for an item level click event',
            eventTrackingData: {
              ...trackingData,
              componentName: 'portrait-video',
              itemTracker: {
                type: 'portrait-video-promo',
                text: 'Rollercoaster facts... while riding a rollercoaster',
                position: 1,
                duration: 73000,
                resourceId: 'test-item-id',
                label: 'test-item-label',
              },
              groupTracker: {
                itemCount: 15,
                resourceId: 'test-group-id',
              },
            },
            expectedItemEvent: {
              duration: 73000,
              link: 'http://www.bbc.com/pidgin/tori-51745682',
              name: 'portrait-video',
              position: 1,
              resource_id: 'test-item-id',
              text: 'Rollercoaster facts... while riding a rollercoaster',
              type: 'portrait-video-promo',
              label: 'test-item-label',
            },
            expectedGroupEvent: {
              item_count: 15,
              name: 'article-sty',
              resource_id: 'test-group-id',
              type: 'portrait-video',
            },
          },
        ])(
          '$title',
          async ({
            eventTrackingData,
            expectedItemEvent,
            expectedGroupEvent,
          }) => {
            const { result } = renderHook(
              () => useViewTracker(eventTrackingData),
              {
                wrapper: props => wrapper({ ...props, atiData: atiAnalytics }),
              },
            );
            const element = document.createElement('div');

            await result.current.ref(element);

            const observerInstance = getObserverInstance(element);

            act(() => {
              triggerIntersection({
                changes: [{ isIntersecting: true }],
                observer: observerInstance,
              });
            });

            await act(() => {
              jest.advanceTimersByTime(1100);
            });

            const [[, options]] = (global.IntersectionObserver as jest.Mock)
              .mock.calls;

            expect(global.IntersectionObserver).toHaveBeenCalledTimes(1);
            expect(options).toEqual({ threshold: [0.5] });
            expect(reverbMock.userActionEvent).toHaveBeenCalledTimes(1);
            expect(reverbMock.userActionEvent).toHaveBeenCalledWith(
              'viewability',
              '',
              {
                event: { action: 'view', category: 'viewability' },
                group: expectedGroupEvent,
                item: expectedItemEvent,
              },
              undefined,
              undefined,
              false,
            );
          },
        );
      });
    });
  });

  describe('Resonance dual-run', () => {
    const trackingData = {
      componentName: 'most-read',
      format: 'CHD=promo::2',
      url: 'http://www.bbc.com/pidgin/tori-51745682',
    };

    it('should dispatch a resonance event', async () => {
      const { result } = renderHook(() => useViewTracker(trackingData), {
        wrapper: props => wrapper({ ...props, atiData: atiAnalytics }),
      });
      const element = document.createElement('div');

      await result.current.ref(element);

      const observerInstance = getObserverInstance(element);

      act(() => {
        triggerIntersection({
          changes: [{ isIntersecting: true }],
          observer: observerInstance,
        });
      });

      await act(() => {
        jest.advanceTimersByTime(1100);
      });

      expect(buildResonanceEventConfig).toHaveBeenCalledTimes(1);
      expect(dispatchViewabilityEvent).toHaveBeenCalledTimes(1);
      expect(reverbMock.userActionEvent).toHaveBeenCalledTimes(1);
    });
  });

  describe('Error handling', () => {
    it('should not throw error and not send event to ATI when no tracking data passed into hook', async () => {
      const trackingData = undefined;

      const { result } = renderHook(() => useViewTracker(trackingData), {
        wrapper,
        initialProps: {},
      });

      const element = document.createElement('div');

      await result.current.ref(element);

      expect(result).not.toHaveProperty('error');
      expect(global.fetch).not.toHaveBeenCalled();
    });

    it('should not throw error and not send event to ATI when no tracking data from the event context provider is passed into hook', async () => {
      const trackingData = {
        componentName: 'most-read',
        format: 'CHD=promo::2',
        url: 'http://www.bbc.com/pidgin/tori-51745682',
      };
      const { result } = renderHook(() => useViewTracker(trackingData), {
        wrapper,
        initialProps: {
          pageData: undefined,
        },
      });
      const element = document.createElement('div');

      await result.current.ref(element);

      expect(result).not.toHaveProperty('error');
      expect(global.fetch).not.toHaveBeenCalled();
    });

    it('should not throw error and not send event to ATI when unexpected data passed into hook', async () => {
      const trackingData = {
        foo: 'bar',
      };

      // @ts-expect-error partial data for tests
      const { result } = renderHook(() => useViewTracker(trackingData), {
        wrapper,
        initialProps: {},
      });
      const element = document.createElement('div');

      await result.current.ref(element);

      expect(result).not.toHaveProperty('error');
      expect(global.fetch).not.toHaveBeenCalled();
    });

    it('should not throw error and not send event to ATI when unexpected data type passed into hook', async () => {
      const trackingData = ['unexpected data type'];

      // @ts-expect-error partial data for tests
      const { result } = renderHook(() => useViewTracker(trackingData), {
        wrapper,
        initialProps: {},
      });

      const element = document.createElement('div');

      await result.current.ref(element);

      expect(result).not.toHaveProperty('error');
      expect(global.fetch).not.toHaveBeenCalled();
    });

    it('should not throw error and not send event to ATI when no element is passed into hook ref callback function', async () => {
      const trackingData = {
        componentName: 'most-read',
        format: 'CHD=promo::2',
        url: 'http://www.bbc.com/pidgin/tori-51745682',
      };

      const { result } = renderHook(() => useViewTracker(trackingData), {
        wrapper,
        initialProps: {},
      });

      const element = null;

      await result.current.ref(element);

      expect(result).not.toHaveProperty('error');
      expect(global.IntersectionObserver).not.toHaveBeenCalled();
      expect(global.fetch).not.toHaveBeenCalled();
    });
  });
});
