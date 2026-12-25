import { RefObject } from 'react';
import {
  act,
  screen,
  render,
  fireEvent,
} from '#app/components/react-testing-library-with-providers';
import * as clickTrackerHook from '#app/hooks/useClickTrackerHandler';
import * as viewTrackerHook from '#app/hooks/useViewTracker';
import * as intersectionObserver from '#app/hooks/useViewTracker/getIntersectionObserver';
import * as trackingRequests from '#app/lib/analyticsUtils/dispatchTrackingRequests';
import PortraitCarouselNavigation from '.';
import { PROMO_ITEM_WIDTH_MIN } from '../utils/styleUtils';

jest.mock('#app/hooks/useClickTrackerHandler', () => ({
  __esModule: true,
  ...jest.requireActual('#app/hooks/useClickTrackerHandler'),
}));

jest.mock('#app/hooks/useViewTracker', () => ({
  __esModule: true,
  ...jest.requireActual('#app/hooks/useViewTracker'),
}));

jest.mock('#app/hooks/useViewTracker/getIntersectionObserver', () => ({
  __esModule: true,
  ...jest.requireActual('#app/hooks/useViewTracker/getIntersectionObserver'),
}));

jest.mock('#app/lib/analyticsUtils/dispatchTrackingRequests', () => ({
  __esModule: true,
  ...jest.requireActual('#app/lib/analyticsUtils/dispatchTrackingRequests'),
}));

jest.useFakeTimers();

const createMockScrollElementRef = ({
  startScrollPosition,
  itemCount,
  paneWidth,
}: {
  startScrollPosition: number;
  itemCount: number;
  paneWidth: number;
}) => {
  const mockHTMLElementRef = {
    current: {
      scrollLeft: startScrollPosition,
      scrollWidth: PROMO_ITEM_WIDTH_MIN * itemCount,
      clientWidth: PROMO_ITEM_WIDTH_MIN * paneWidth,
      scrollBy: jest.fn(),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
    },
  } as unknown as RefObject<HTMLUListElement>;

  (mockHTMLElementRef.current.scrollBy as jest.Mock).mockImplementation(
    ({ left }) => {
      mockHTMLElementRef.current.scrollLeft += left;
    },
  );

  return mockHTMLElementRef;
};

describe('PortraitCarouselNavigation', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it(`Should scroll items by ${PROMO_ITEM_WIDTH_MIN}px when the right button is clicked`, async () => {
    const mockRef = createMockScrollElementRef({
      startScrollPosition: 0,
      itemCount: 3,
      paneWidth: 1,
    });

    await act(async () => {
      render(<PortraitCarouselNavigation scrollPaneRef={mockRef} />);
    });

    const rightButton = screen.getByTestId('pv-scroll-right');

    await act(async () => {
      fireEvent.click(rightButton);
      fireEvent.click(rightButton);
      jest.runAllTimers();
    });

    expect(mockRef.current.scrollLeft).toBe(PROMO_ITEM_WIDTH_MIN * 2);
  });

  it(`Should scroll items by negative ${PROMO_ITEM_WIDTH_MIN}px when the left button is clicked`, async () => {
    const mockRef = createMockScrollElementRef({
      startScrollPosition: PROMO_ITEM_WIDTH_MIN * 2,
      itemCount: 3,
      paneWidth: 1,
    });

    await act(async () => {
      render(<PortraitCarouselNavigation scrollPaneRef={mockRef} />);
    });

    const leftButton = screen.getByTestId('pv-scroll-left');

    await act(async () => {
      fireEvent.click(leftButton);
      fireEvent.click(leftButton);
      jest.runAllTimers();
    });

    expect(mockRef.current.scrollLeft).toBe(0);
  });

  it('Should disable left button when the scroll pane is at the beginning', async () => {
    const mockRef = createMockScrollElementRef({
      startScrollPosition: 0,
      itemCount: 2,
      paneWidth: 1,
    });

    await act(async () => {
      render(<PortraitCarouselNavigation scrollPaneRef={mockRef} />);
    });

    const leftButton = screen.getByTestId('pv-scroll-left');
    const rightButton = screen.getByTestId('pv-scroll-right');

    await act(async () => {
      fireEvent.click(leftButton);
      jest.runAllTimers();
    });

    expect(mockRef.current.scrollLeft).toBe(0);
    expect(leftButton).toBeDisabled();
    expect(rightButton).not.toBeDisabled();
  });

  it('Should disable right button when the scroll pane is at the end', async () => {
    const mockRef = createMockScrollElementRef({
      startScrollPosition: 0,
      itemCount: 3,
      paneWidth: 1,
    });

    await act(async () => {
      render(<PortraitCarouselNavigation scrollPaneRef={mockRef} />);
    });

    const rightButton = screen.getByTestId('pv-scroll-right');
    const leftButton = screen.getByTestId('pv-scroll-left');

    await act(async () => {
      fireEvent.click(rightButton);
      fireEvent.click(rightButton);
      fireEvent.click(rightButton);
      jest.runAllTimers();
    });

    expect(mockRef.current.scrollLeft).toBe(PROMO_ITEM_WIDTH_MIN * 3);
    expect(rightButton).toBeDisabled();
    expect(leftButton).not.toBeDisabled();
  });

  it('Should enable both left and right buttons when scrolled mid way', async () => {
    const mockRef = createMockScrollElementRef({
      startScrollPosition: PROMO_ITEM_WIDTH_MIN,
      itemCount: 4,
      paneWidth: 1,
    });

    await act(async () => {
      render(<PortraitCarouselNavigation scrollPaneRef={mockRef} />);
    });

    const leftButton = screen.getByTestId('pv-scroll-left');
    const rightButton = screen.getByTestId('pv-scroll-right');

    expect(leftButton).not.toBeDisabled();
    expect(rightButton).not.toBeDisabled();
  });

  it('sets up a view tracker for each button with matching click tracking identifiers', async () => {
    const previousRef = jest.fn();
    const nextRef = jest.fn();
    const viewTracker = jest
      .spyOn(viewTrackerHook, 'default')
      .mockImplementation(data => ({
        ref: data?.itemTracker?.text === 'previous' ? previousRef : nextRef,
      }));
    const clickTracker = jest
      .spyOn(clickTrackerHook, 'default')
      .mockReturnValue({});
    const mockRef = createMockScrollElementRef({
      startScrollPosition: 0,
      itemCount: 3,
      paneWidth: 1,
    });
    const trackingData = {
      componentName: 'portrait-video-carousel',
      alwaysInView: true,
      groupTracker: { name: 'Videos', type: 'curation', itemCount: 3 },
    };

    await act(async () => {
      render(
        <PortraitCarouselNavigation
          scrollPaneRef={mockRef}
          eventTrackingData={trackingData}
        />,
      );
    });

    const previousData = {
      ...trackingData,
      componentName: 'portrait-video-navigation',
      alwaysInView: false,
      itemTracker: {
        type: 'portrait-video-carousel-navigation',
        text: 'previous',
        position: 1,
      },
    };
    const nextData = {
      ...trackingData,
      componentName: 'portrait-video-navigation',
      alwaysInView: false,
      itemTracker: {
        type: 'portrait-video-carousel-navigation',
        text: 'next',
        position: 2,
      },
    };

    expect(viewTracker).toHaveBeenCalledWith(previousData);
    expect(viewTracker).toHaveBeenCalledWith(nextData);
    expect(clickTracker).toHaveBeenCalledWith({
      ...previousData,
      preventNavigation: true,
    });
    expect(clickTracker).toHaveBeenCalledWith({
      ...nextData,
      preventNavigation: true,
    });
    expect(previousRef).toHaveBeenCalledWith(
      screen.getByTestId('pv-scroll-left'),
    );
    expect(nextRef).toHaveBeenCalledWith(screen.getByTestId('pv-scroll-right'));
  });

  it('records a view after a button is visible for one second, even if clicked during that time', async () => {
    const observers = new Map<Element, (_isInView: boolean) => void>();
    jest
      .spyOn(intersectionObserver, 'default')
      .mockImplementation(async ({ componentViewStateSetter }) => ({
        root: null,
        rootMargin: '0px',
        scrollMargin: '0px',
        thresholds: [0.5],
        observe: element => {
          observers.set(element, componentViewStateSetter);
        },
        unobserve: jest.fn(),
        disconnect: jest.fn(),
        takeRecords: () => [],
      }));
    const dispatch = jest
      .spyOn(trackingRequests, 'default')
      .mockResolvedValue();
    jest.spyOn(clickTrackerHook, 'default').mockReturnValue({});
    const mockRef = createMockScrollElementRef({
      startScrollPosition: 0,
      itemCount: 3,
      paneWidth: 1,
    });

    await act(async () => {
      render(
        <PortraitCarouselNavigation
          scrollPaneRef={mockRef}
          eventTrackingData={{ componentName: 'portrait-video-carousel' }}
        />,
        { toggles: { eventTracking: { enabled: true } } },
      );
    });

    const nextButton = screen.getByTestId('pv-scroll-right');
    expect(observers.has(screen.getByTestId('pv-scroll-left'))).toBe(true);
    expect(observers.has(nextButton)).toBe(true);
    expect(dispatch).not.toHaveBeenCalled();

    await act(async () => {
      observers.get(nextButton)?.(true);
    });
    await act(async () => {
      fireEvent.click(nextButton);
      jest.advanceTimersByTime(100);
    });
    await act(async () => {
      jest.advanceTimersByTime(900);
    });

    expect(dispatch).toHaveBeenCalledTimes(1);
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({
        reverbParameters: expect.objectContaining({
          componentName: 'portrait-video-navigation',
          itemTracker: {
            type: 'portrait-video-carousel-navigation',
            text: 'next',
            position: 2,
          },
        }),
      }),
    );
  });

  it('Should call clickTrackerHandler onClick when the left button is clicked', async () => {
    const mockClickHandler = jest.fn();
    jest
      .spyOn(clickTrackerHook, 'default')
      .mockReturnValue({ onClick: mockClickHandler });

    const mockRef = createMockScrollElementRef({
      startScrollPosition: PROMO_ITEM_WIDTH_MIN,
      itemCount: 4,
      paneWidth: 1,
    });

    await act(async () => {
      render(<PortraitCarouselNavigation scrollPaneRef={mockRef} />);
    });

    await act(async () => {
      fireEvent.click(screen.getByTestId('pv-scroll-left'));
      jest.runAllTimers();
    });

    expect(mockClickHandler).toHaveBeenCalledTimes(1);
  });

  it('Should call clickTrackerHandler onClick when the right button is clicked', async () => {
    const mockClickHandler = jest.fn();
    jest
      .spyOn(clickTrackerHook, 'default')
      .mockReturnValue({ onClick: mockClickHandler });

    const mockRef = createMockScrollElementRef({
      startScrollPosition: PROMO_ITEM_WIDTH_MIN,
      itemCount: 4,
      paneWidth: 1,
    });

    await act(async () => {
      render(<PortraitCarouselNavigation scrollPaneRef={mockRef} />);
    });

    await act(async () => {
      fireEvent.click(screen.getByTestId('pv-scroll-right'));
      jest.runAllTimers();
    });

    expect(mockClickHandler).toHaveBeenCalledTimes(1);
  });
});
