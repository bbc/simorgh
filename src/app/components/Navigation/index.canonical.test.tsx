import { PageTypes, Services } from '#app/models/types/global';
import {
  ARTICLE_PAGE,
  HOME_PAGE,
  MEDIA_ARTICLE_PAGE,
  STORY_PAGE,
  TOPIC_PAGE,
} from '#app/routes/utils/pageTypes';
import { ComponentProps } from 'react';
import { matchers } from '@emotion/jest';
import useShowLivePagePromoExperiment from '#app/components/LivePagePromoExperiment/useShowLivePagePromoExperiment';
import { topStoriesBlocksWithLiveItem } from '#app/components/TopBarOJs/helpers/fixtureData';
import MockIntersectionObserver from '../intersection-observer-testing-library';
import CanonicalNavigation from './index.canonical';
import {
  STICKY_MIN_VIEWPORT_HEIGHT,
  STICKY_NAV_HIDE_SCROLL_DISTANCE_PX,
  STICKY_NAV_SHOW_SCROLL_DISTANCE_PX,
} from './config';
import { STICKY_DROPDOWN_CLASS_NAME } from './index.styles';
import {
  dropdownTestId,
  scrollableTestId,
  dropdownListItems,
  scrollableListItems,
} from './testHelpers';
import {
  render,
  fireEvent,
  act,
  screen,
} from '../react-testing-library-with-providers';
import dispatchTrackingRequests from '../../lib/analyticsUtils/dispatchTrackingRequests';

jest.mock('../../lib/analyticsUtils/dispatchTrackingRequests', () => ({
  __esModule: true,
  ...jest.requireActual('../../lib/analyticsUtils/dispatchTrackingRequests'),
  default: jest.fn(),
}));

jest.mock(
  '#app/components/LivePagePromoExperiment/useShowLivePagePromoExperiment',
  () => ({
    __esModule: true,
    default: jest.fn(),
  }),
);

const dispatchTrackingRequestsMock = jest.mocked(dispatchTrackingRequests);
const showLivePagePromoExperimentMock = jest.mocked(
  useShowLivePagePromoExperiment,
);
const mockIntersectionObserver = new MockIntersectionObserver();

expect.extend(matchers);

const blocks = [{ id: '1', title: 'Story' }];

const navigationProps: ComponentProps<typeof CanonicalNavigation> = {
  topScrollableListItems: scrollableListItems,
  bottomScrollableListItems: scrollableListItems,
  dropdownListItems,
  stickyTopScrollableListItems: scrollableListItems,
  stickyBottomScrollableListItems: scrollableListItems,
  stickyDropdownListItems: dropdownListItems,
  menuAnnouncedText: 'menu',
  dir: 'ltr',
};

const navigation = (
  <CanonicalNavigation
    topScrollableListItems={scrollableListItems}
    bottomScrollableListItems={scrollableListItems}
    dropdownListItems={dropdownListItems}
    stickyTopScrollableListItems={scrollableListItems}
    stickyBottomScrollableListItems={scrollableListItems}
    stickyDropdownListItems={dropdownListItems}
    menuAnnouncedText="menu"
    dir="ltr"
  />
);

describe('Navigation - Canonical', () => {
  describe('snapshots', () => {
    it('renders the navigation bar correctly', () => {
      const { container } = render(navigation);
      expect(container).toMatchSnapshot();
    });
  });

  describe('assertions', () => {
    it('shows the scrolling menu, with the dropdown menu hidden by default', () => {
      const { queryByTestId, getAllByTestId } = render(navigation);
      const dropdown = queryByTestId(dropdownTestId)?.parentElement;
      const [scrollableNavTopRow] = getAllByTestId(scrollableTestId);
      expect(scrollableNavTopRow).toBeInTheDocument();
      expect(dropdown).toHaveAttribute('height', '0');
    });

    it('opens the dropdown menu when the hamburger button is clicked', () => {
      const { getByRole, getByTestId } = render(navigation);

      const menuButton = getByRole('button', { name: 'menu' });
      fireEvent.click(menuButton);
      expect(menuButton).toHaveAttribute('aria-expanded', 'true');

      const dropdown = getByTestId(dropdownTestId);
      expect(dropdown).toHaveTextContent('Item 1');
    });

    it('pressing Tab on the last item in an open dropdown menu closes the menu and moves on to the next item on the page', () => {
      const { getByRole } = render(
        <>
          {navigation}
          <main>
            <a href="/first-article">First article</a>
          </main>
        </>,
      );

      const menuButton = getByRole('button', { name: 'menu' });
      fireEvent.click(menuButton);
      expect(menuButton).toHaveAttribute('aria-expanded', 'true');

      const lastLink = getByRole('link', { name: 'Item 2' });
      lastLink.focus();
      fireEvent.keyDown(lastLink, { key: 'Tab' });

      expect(menuButton).toHaveAttribute('aria-expanded', 'false');
      expect(document.activeElement).toBe(
        getByRole('link', { name: 'First article' }),
      );
    });

    it('pressing Shift+Tab moves backward through the dropdown menu items, then back to the hamburger button', () => {
      const { getByRole } = render(
        <>
          {navigation}
          <main>
            <a href="/first-article">First article</a>
          </main>
        </>,
      );

      const menuButton = getByRole('button', { name: 'menu' });
      fireEvent.click(menuButton);
      const lastLink = getByRole('link', { name: 'Item 2' });
      lastLink.focus();

      fireEvent.keyDown(lastLink, { key: 'Tab', shiftKey: true });
      expect(document.activeElement).toBe(
        getByRole('link', { name: 'Item 1' }),
      );

      fireEvent.keyDown(document.activeElement as HTMLElement, {
        key: 'Tab',
        shiftKey: true,
      });
      expect(document.activeElement).toBe(menuButton);
      expect(menuButton).toHaveAttribute('aria-expanded', 'true');
    });

    it('pressing Tab right after opening the dropdown menu moves focus to its first item', () => {
      const { getByRole } = render(navigation);

      fireEvent.click(getByRole('button', { name: 'menu' }));
      fireEvent.keyDown(document.activeElement as HTMLElement, { key: 'Tab' });

      expect(document.activeElement).toBe(
        getByRole('link', { name: 'Item 1' }),
      );
    });

    it('pressing Tab moves forward through the dropdown menu items, one by one', () => {
      const { getByRole } = render(navigation);

      fireEvent.click(getByRole('button', { name: 'menu' }));
      const firstLink = getByRole('link', { name: 'Item 1' });
      firstLink.focus();
      fireEvent.keyDown(firstLink, { key: 'Tab' });

      expect(document.activeElement).toBe(
        getByRole('link', { name: 'Item 2' }),
      );
    });

    describe('the related articles block ("Top Bar onward journeys")', () => {
      it('hides Top Bar OJs when the experiment promo is shown', () => {
        const liveItem = topStoriesBlocksWithLiveItem[1];
        const livePage = {
          headline: liveItem.headline ?? '',
          destinationUrl: liveItem.destinationUrl ?? '',
        };
        showLivePagePromoExperimentMock.mockReturnValueOnce(true);

        render(
          <CanonicalNavigation
            {...navigationProps}
            // @ts-expect-error partial data for test fixtures
            blocks={topStoriesBlocksWithLiveItem}
            livePage={livePage}
          />,
          {
            pageType: ARTICLE_PAGE,
            service: 'hindi',
            toggles: { topBarOJs: { enabled: true } },
          },
        );

        expect(
          screen.queryByTestId('top-bar-onward-journeys'),
        ).not.toBeInTheDocument();
        expect(screen.getByTestId('top-bar-live-promo')).toBeInTheDocument();
        const liveDestinationLinks = screen
          .getAllByRole('link')
          .filter(link =>
            link.getAttribute('href')?.endsWith(livePage.destinationUrl),
          );
        expect(liveDestinationLinks).toHaveLength(1);
      });

      it.each([
        [
          'does not show the related articles block when the feature is turned off',
          { ...navigationProps, blocks },
          { topBarOJs: { enabled: false } },
          queryByTestId =>
            expect(queryByTestId('top-bar-onward-journeys')).toBeNull(),
        ],
        [
          'shows the related articles block when the feature is turned on and there are articles to show',
          { ...navigationProps, blocks },
          { topBarOJs: { enabled: true } },
          queryByTestId =>
            expect(queryByTestId('top-bar-onward-journeys')).not.toBeNull(),
        ],
        [
          'does not show the related articles block when there are no articles to show, even if the feature is turned on',
          { ...navigationProps, blocks: [] },
          { topBarOJs: { enabled: true } },
          queryByTestId =>
            expect(queryByTestId('top-bar-onward-journeys')).toBeNull(),
        ],
      ])('%s', (_, props, toggles, assertion) => {
        // @ts-expect-error partial data for testing purposes
        const { queryByTestId } = render(<CanonicalNavigation {...props} />, {
          toggles,
        });
        assertion(queryByTestId);
      });
    });
  });

  describe('sticky navigation', () => {
    const defaultMediaQuery = window.matchMedia('');
    const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
    const LANDSCAPE_QUERY = '(orientation: landscape) and (max-height: 500px)';
    const MIN_HEIGHT_QUERY = `(min-height: ${STICKY_MIN_VIEWPORT_HEIGHT}px)`;
    const nonMatchingByDefault = [REDUCED_MOTION_QUERY, LANDSCAPE_QUERY];
    const defaultMatchMediaImplementation = (query: string) => ({
      ...defaultMediaQuery,
      media: query,
      matches: nonMatchingByDefault.includes(query)
        ? false
        : defaultMediaQuery.matches,
    });
    const enableMotion = () => {
      jest.mocked(window.matchMedia).mockImplementation(query => ({
        ...defaultMediaQuery,
        media: query,
        matches: !nonMatchingByDefault.includes(query),
      }));
    };
    const stickyOptions = {
      bbcOrigin: 'https://www.bbc.com',
      service: 'mundo' as Services,
      pageType: ARTICLE_PAGE,
      toggles: {
        eventTracking: { enabled: true },
        topBarOJs: { enabled: true },
        stickyNavigation: { enabled: true },
      },
    };

    // Flush each animation frame separately so React effects can commit
    // before the next frame is scheduled. Pass a lower `frames` count
    // to test intermediate animation states.
    const scrollTo = (scrollY: number, frames = 4) => {
      Object.defineProperty(window, 'scrollY', {
        configurable: true,
        value: scrollY,
      });
      fireEvent.scroll(window);
      for (let frame = 0; frame < frames; frame += 1) {
        act(() => {
          jest.advanceTimersByTime(20);
        });
      }
    };

    // Navigation slot position in the document and the scroll position
    // at which it reaches the top of the viewport.
    const NAV_SLOT_DOCUMENT_TOP = 150;
    const SLOT_REACHED_Y = NAV_SLOT_DOCUMENT_TOP;
    // Start far enough down the page to reveal the bar twice
    // without reaching the navigation slot.
    const SCROLLED_DOWN_Y =
      NAV_SLOT_DOCUMENT_TOP + 2 * STICKY_NAV_SHOW_SCROLL_DISTANCE_PX + 50;
    const REVEAL_Y = SCROLLED_DOWN_Y - STICKY_NAV_SHOW_SCROLL_DISTANCE_PX;
    // Scrolling down by the hide distance from there hides it again.
    const HIDE_Y = REVEAL_Y + STICKY_NAV_HIDE_SCROLL_DISTANCE_PX;
    const revealBar = () => {
      scrollTo(SCROLLED_DOWN_Y);
      scrollTo(REVEAL_Y);
    };

    const articleNavigation = (
      <>
        {navigation}
        <main>
          <h1>Article headline</h1>
          <p>Image caption before the article body</p>
          <p data-sticky-nav-anchor>First line of article body text</p>
        </main>
      </>
    );
    beforeEach(() => {
      dispatchTrackingRequestsMock.mockClear();
      mockIntersectionObserver.clearObservers();
      // @ts-expect-error mocking required for tests
      global.IntersectionObserver = jest.fn(
        mockIntersectionObserver.getMockIntersectionObserver(),
      );
      jest.useFakeTimers();
      jest
        .mocked(window.matchMedia)
        .mockImplementation(defaultMatchMediaImplementation);
      Object.defineProperty(window, 'scrollY', {
        configurable: true,
        value: 0,
      });
      // jsdom doesn't implement scrolling.
      jest.spyOn(window, 'scrollBy').mockImplementation(() => undefined);
      // Model the navigation slot's position relative to the viewport
      // as the page scrolls. All other elements are mocked as being
      // above the viewport.
      jest
        .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
        .mockImplementation(function getRect(this: HTMLElement) {
          const isNavSlot =
            this.firstElementChild?.getAttribute('data-e2e') === 'sticky-nav';
          const top = isNavSlot ? NAV_SLOT_DOCUMENT_TOP - window.scrollY : -288;
          return {
            x: 0,
            y: top,
            top,
            bottom: top + 88,
            left: 0,
            right: 320,
            width: 320,
            height: 88,
            toJSON: () => ({}),
          };
        });
    });

    afterEach(() => {
      jest.restoreAllMocks();
      jest.useRealTimers();
      Object.defineProperty(window, 'scrollY', {
        configurable: true,
        value: 0,
      });
    });

    describe('sticky navigation toggle', () => {
      it.each([
        ['disabled', { stickyNavigation: { enabled: false } }],
        ['not configured', {}],
      ])(
        'does not enable sticky navigation when the toggle is %s',
        (_, toggleOverrides) => {
          const { container } = render(articleNavigation, {
            ...stickyOptions,
            toggles: {
              eventTracking: { enabled: true },
              topBarOJs: { enabled: true },
              ...toggleOverrides,
            },
          });
          revealBar();

          expect(
            container.querySelector('[data-e2e="sticky-nav"]'),
          ).not.toBeInTheDocument();
          expect(
            screen.getByRole('button', { name: 'menu' }),
          ).toBeInTheDocument();
        },
      );

      it('does not send a sticky navigation view event when the toggle is disabled', async () => {
        render(articleNavigation, {
          ...stickyOptions,
          toggles: {
            eventTracking: { enabled: true },
            stickyNavigation: { enabled: false },
          },
        });
        revealBar();
        await act(() => Promise.resolve());
        await act(async () => {
          mockIntersectionObserver.triggerAllObservers();
        });
        act(() => {
          jest.advanceTimersByTime(1000);
        });

        expect(mockIntersectionObserver.observers.size).toBe(0);
        expect(dispatchTrackingRequestsMock).not.toHaveBeenCalledWith(
          expect.objectContaining({
            reverbParameters: expect.objectContaining({
              componentName: 'navigation',
              type: 'view',
            }),
          }),
        );
      });
    });

    describe('sticky navigation eligibility', () => {
      it.each([240, 299, 300, 301])(
        'only enables sticky navigation at viewport widths of at least 300px (testing %spx)',
        width => {
          jest.mocked(window.matchMedia).mockImplementation(query => ({
            ...defaultMediaQuery,
            media: query,
            matches:
              // eslint-disable-next-line no-nested-ternary
              query === '(min-width: 300px)'
                ? width >= 300
                : !nonMatchingByDefault.includes(query),
          }));
          const { container } = render(articleNavigation, stickyOptions);
          revealBar();
          const stickyNav = container.querySelector('[data-e2e="sticky-nav"]');

          if (width < 300) {
            expect(stickyNav).not.toBeInTheDocument();
            expect(
              screen.getByRole('button', { name: 'menu' }),
            ).toBeInTheDocument();
          } else {
            expect(stickyNav).toHaveAttribute('data-sticky-visible', 'true');
          }
        },
      );

      it('disables and re-enables sticky navigation when crossing the minimum width breakpoint', () => {
        const addListener = jest.fn();
        const mediaQuery = {
          ...defaultMediaQuery,
          media: '(min-width: 300px)',
          addListener,
        };
        jest
          .mocked(window.matchMedia)
          .mockImplementation(query =>
            query === mediaQuery.media
              ? mediaQuery
              : defaultMatchMediaImplementation(query),
          );
        const { container } = render(articleNavigation, stickyOptions);
        revealBar();
        fireEvent.click(screen.getByRole('button', { name: 'menu' }));
        const handleChange = addListener.mock.calls[0][0];

        act(() => {
          handleChange({ ...mediaQuery, matches: false });
        });

        expect(container.querySelector('[data-e2e="sticky-nav"]')).toBeNull();
        expect(screen.getByRole('button', { name: 'menu' })).toHaveAttribute(
          'aria-expanded',
          'false',
        );

        act(() => {
          handleChange({ ...mediaQuery, matches: true });
        });
        scrollTo(REVEAL_Y - STICKY_NAV_SHOW_SCROLL_DISTANCE_PX);

        expect(
          container.querySelector('[data-e2e="sticky-nav"]'),
        ).toHaveAttribute('data-sticky-visible', 'true');
      });

      it('does not enable sticky navigation above the maximum viewport width', () => {
        jest.mocked(window.matchMedia).mockImplementation(query => ({
          ...defaultMediaQuery,
          media: query,
          matches:
            // eslint-disable-next-line no-nested-ternary
            query === '(max-width: 1007px)'
              ? false
              : !nonMatchingByDefault.includes(query),
        }));
        const { container } = render(navigation, stickyOptions);
        revealBar();

        expect(container.querySelector('[data-e2e="sticky-nav"]')).toBeNull();
      });

      it('does not enable sticky navigation in short landscape viewports', () => {
        jest.mocked(window.matchMedia).mockImplementation(query => ({
          ...defaultMediaQuery,
          media: query,
          matches: query === LANDSCAPE_QUERY,
        }));
        const { container } = render(navigation, stickyOptions);
        revealBar();

        expect(container.querySelector('[data-e2e="sticky-nav"]')).toBeNull();
      });

      it('does not enable sticky navigation below the minimum viewport height', () => {
        jest.mocked(window.matchMedia).mockImplementation(query => ({
          ...defaultMediaQuery,
          media: query,
          matches:
            // eslint-disable-next-line no-nested-ternary
            query === MIN_HEIGHT_QUERY
              ? false
              : !nonMatchingByDefault.includes(query),
        }));
        const { container } = render(navigation, stickyOptions);
        revealBar();

        expect(container.querySelector('[data-e2e="sticky-nav"]')).toBeNull();
      });

      it('does not enable sticky navigation when reduced motion is preferred', () => {
        jest.mocked(window.matchMedia).mockImplementation(query => ({
          ...defaultMediaQuery,
          media: query,
          matches: query === REDUCED_MOTION_QUERY,
        }));
        const { container } = render(navigation, stickyOptions);
        revealBar();

        expect(container.querySelector('[data-e2e="sticky-nav"]')).toBeNull();
      });

      it.each<Services>([
        'mundo',
        'portuguese',
        'russian',
        'indonesia',
        'turkce',
        'urdu',
      ])(
        'shows the sticky navigation on the %s edition when the toggle is enabled',
        service => {
          const { container } = render(articleNavigation, {
            ...stickyOptions,
            service,
          });
          revealBar();

          expect(
            container.querySelector('[data-e2e="sticky-nav"]'),
          ).toHaveAttribute('data-sticky-visible', 'true');
        },
      );

      it.each([['Lite', { isLite: true }]])(
        'does not show the sticky navigation bar when the page is %s',
        (_, options) => {
          const { container } = render(navigation, {
            ...stickyOptions,
            ...options,
          });
          revealBar();

          expect(
            container.querySelector('[data-e2e="sticky-nav"]'),
          ).not.toBeInTheDocument();
        },
      );

      it.each<PageTypes>([
        HOME_PAGE,
        TOPIC_PAGE,
        MEDIA_ARTICLE_PAGE,
        STORY_PAGE,
      ])(
        'does not enable sticky navigation on a %s page when the toggle is enabled',
        pageType => {
          const { container } = render(articleNavigation, {
            ...stickyOptions,
            pageType,
          });
          revealBar();

          expect(
            container.querySelector('[data-e2e="sticky-nav"]'),
          ).not.toBeInTheDocument();
          expect(
            screen.getByRole('button', { name: 'menu' }),
          ).toBeInTheDocument();
        },
      );
    });

    describe('sticky navigation visibility', () => {
      it('does not track the navigation while it is in ordinary page flow', async () => {
        render(articleNavigation, stickyOptions);
        await act(() => Promise.resolve());

        expect(mockIntersectionObserver.observers.size).toBe(0);
      });

      it('sends a Piano view event when the sticky navigation first becomes visible', async () => {
        render(articleNavigation, stickyOptions);
        revealBar();
        await act(() => Promise.resolve());
        expect(mockIntersectionObserver.observers.size).toBeGreaterThan(0);
        await act(async () => {
          mockIntersectionObserver.triggerAllObservers();
        });
        act(() => {
          jest.advanceTimersByTime(1000);
        });

        expect(dispatchTrackingRequestsMock).toHaveBeenCalledWith(
          expect.objectContaining({
            reverbParameters: expect.objectContaining({
              componentName: 'navigation',
              type: 'view',
            }),
          }),
        );
      });

      it('does not send a view event if the bar is pinned but its appearance is interrupted', () => {
        const { container } = render(articleNavigation, stickyOptions);
        scrollTo(SCROLLED_DOWN_Y);
        scrollTo(REVEAL_Y, 1);

        expect(
          container.querySelector('[data-e2e="sticky-nav"]'),
        ).toHaveAttribute('data-sticky-visible', 'false');

        scrollTo(SCROLLED_DOWN_Y);
        act(() => {
          jest.advanceTimersByTime(1000);
        });

        expect(dispatchTrackingRequestsMock).not.toHaveBeenCalledWith(
          expect.objectContaining({
            reverbParameters: expect.objectContaining({
              componentName: 'navigation',
            }),
          }),
        );
      });

      it('only tracks one view when the sticky navigation hides and becomes visible again', async () => {
        const stickyViewEvents = () =>
          dispatchTrackingRequestsMock.mock.calls.filter(
            ([{ reverbParameters, trackingFlags }]) =>
              reverbParameters.componentName === 'navigation' &&
              !trackingFlags.eventSent,
          );

        render(articleNavigation, stickyOptions);
        revealBar();
        await act(() => Promise.resolve());
        expect(mockIntersectionObserver.observers.size).toBeGreaterThan(0);
        await act(async () => {
          mockIntersectionObserver.triggerAllObservers();
        });
        act(() => {
          jest.advanceTimersByTime(1000);
        });

        expect(stickyViewEvents()).toHaveLength(1);

        scrollTo(HIDE_Y);
        scrollTo(REVEAL_Y);
        act(() => {
          jest.advanceTimersByTime(1000);
        });

        expect(stickyViewEvents()).toHaveLength(1);
      });

      it.each([1, 0, -1])(
        'only reveals sticky navigation when the article start is at or above the viewport top (testing %spx)',
        top => {
          const { container } = render(articleNavigation, stickyOptions);
          const firstParagraph = screen.getByText(
            'First line of article body text',
          );
          jest.spyOn(firstParagraph, 'getBoundingClientRect').mockReturnValue({
            ...firstParagraph.getBoundingClientRect(),
            top,
          });

          scrollTo(SCROLLED_DOWN_Y);
          expect(
            container.querySelector('[data-e2e="sticky-nav"]'),
          ).toHaveAttribute('data-sticky-visible', 'false');

          scrollTo(REVEAL_Y);
          expect(
            container.querySelector('[data-e2e="sticky-nav"]'),
          ).toHaveAttribute('data-sticky-visible', top <= 0 ? 'true' : 'false');
        },
      );

      it('only pins navigation when scrolling upwards after passing the article start', () => {
        const { container } = render(articleNavigation, stickyOptions);
        const firstParagraph = screen.getByText(
          'First line of article body text',
        );
        const paragraphBounds = jest.spyOn(
          firstParagraph,
          'getBoundingClientRect',
        );
        const bounds = firstParagraph.getBoundingClientRect();
        const stickyNav = container.querySelector('[data-e2e="sticky-nav"]');

        paragraphBounds.mockReturnValue({ ...bounds, top: 1 });
        scrollTo(SCROLLED_DOWN_Y - 1);
        paragraphBounds.mockReturnValue({ ...bounds, top: 0 });
        scrollTo(SCROLLED_DOWN_Y);
        paragraphBounds.mockReturnValue({ ...bounds, top: -1 });
        scrollTo(SCROLLED_DOWN_Y + 1);

        expect(stickyNav).toHaveAttribute('data-sticky-visible', 'false');
        expect(stickyNav).not.toHaveStyle({ position: 'fixed' });
        expect(stickyNav).not.toHaveStyle({
          transition: 'transform 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
        });
        expect(stickyNav?.parentElement).not.toHaveStyle({ height: '88px' });

        scrollTo(SCROLLED_DOWN_Y);

        expect(stickyNav).toHaveAttribute('data-sticky-visible', 'false');
        expect(stickyNav).not.toHaveStyle({ position: 'fixed' });

        scrollTo(SCROLLED_DOWN_Y + 1 - STICKY_NAV_SHOW_SCROLL_DISTANCE_PX);

        expect(stickyNav).toHaveAttribute('data-sticky-visible', 'true');
        expect(stickyNav).toHaveStyle({ position: 'fixed' });
      });

      it('resets upward scroll tracking when focus navigation begins', () => {
        const { container } = render(articleNavigation, stickyOptions);
        const stickyNav = container.querySelector('[data-e2e="sticky-nav"]');

        scrollTo(SCROLLED_DOWN_Y);
        scrollTo(REVEAL_Y + 1);
        fireEvent.keyDown(window, { key: 'Tab' });
        fireEvent.wheel(window, { deltaY: -100 });
        scrollTo(REVEAL_Y - 1);

        expect(stickyNav).toHaveAttribute('data-sticky-visible', 'false');
      });

      it('hides sticky navigation and closes the dropdown when reconnecting with the canonical navigation', () => {
        const { container } = render(articleNavigation, stickyOptions);
        revealBar();
        const menuButton = screen.getByRole('button', { name: 'menu' });
        fireEvent.click(menuButton);

        fireEvent.wheel(window, { deltaY: -100 });
        scrollTo(SLOT_REACHED_Y);

        expect(menuButton).toHaveAttribute('aria-expanded', 'false');
        expect(
          container.querySelector('[data-e2e="sticky-nav"]'),
        ).toHaveAttribute('data-sticky-visible', 'false');
      });

      it('returns to the canonical navigation at the top of the page', () => {
        const { container } = render(articleNavigation, stickyOptions);
        revealBar();
        expect(
          container.querySelector('[data-e2e="sticky-nav"]'),
        ).toHaveAttribute('data-sticky-visible', 'true');

        fireEvent.wheel(window, { deltaY: -100 });
        scrollTo(0);
        act(() => {
          jest.advanceTimersByTime(400);
        });

        expect(
          container.querySelector('[data-e2e="sticky-nav"]'),
        ).not.toHaveStyle({ position: 'fixed' });
      });

      it('keeps the dropdown open during focus-induced scrolling to the navigation slot', () => {
        const { container } = render(articleNavigation, stickyOptions);
        revealBar();
        const menuButton = screen.getByRole('button', { name: 'menu' });
        fireEvent.click(menuButton);
        fireEvent.keyDown(window, { key: 'Tab' });

        scrollTo(SLOT_REACHED_Y);

        expect(menuButton).toHaveAttribute('aria-expanded', 'true');
        expect(
          container.querySelector('[data-e2e="sticky-nav"]'),
        ).toHaveAttribute('data-sticky-visible', 'true');
      });

      it('closes the dropdown on deliberate upward scrolling to the navigation slot after pressing Tab', () => {
        const { container } = render(articleNavigation, stickyOptions);
        revealBar();
        const menuButton = screen.getByRole('button', { name: 'menu' });
        fireEvent.click(menuButton);
        fireEvent.keyDown(window, { key: 'Tab' });
        act(() => {
          jest.advanceTimersByTime(400);
        });

        fireEvent.wheel(window, { deltaY: -100 });
        scrollTo(SLOT_REACHED_Y);

        expect(menuButton).toHaveAttribute('aria-expanded', 'false');
        expect(
          container.querySelector('[data-e2e="sticky-nav"]'),
        ).toHaveAttribute('data-sticky-visible', 'false');
      });

      it('keeps sticky navigation visible until the navigation slot reaches the viewport top', () => {
        const { container } = render(articleNavigation, stickyOptions);
        revealBar();

        scrollTo(SLOT_REACHED_Y + 1);

        expect(
          container.querySelector('[data-e2e="sticky-nav"]'),
        ).toHaveAttribute('data-sticky-visible', 'true');
      });

      it('does not reveal sticky navigation when the article anchor is missing', () => {
        const { container } = render(navigation, stickyOptions);
        revealBar();

        expect(
          container.querySelector('[data-e2e="sticky-nav"]'),
        ).toHaveAttribute('data-sticky-visible', 'false');
      });
    });

    describe('sticky navigation transitions', () => {
      it('does not reveal navigation when an automatic scroll returns to the page top before its first paint', () => {
        const { container } = render(articleNavigation, stickyOptions);
        const stickyNav = container.querySelector(
          '[data-e2e="sticky-nav"]',
        ) as HTMLElement;
        const setAttribute = jest.spyOn(stickyNav, 'setAttribute');
        scrollTo(SCROLLED_DOWN_Y);
        scrollTo(REVEAL_Y, 1);

        expect(stickyNav).toHaveAttribute('data-sticky-visible', 'false');
        expect(stickyNav).toHaveAttribute('hidden');

        scrollTo(0);
        act(() => {
          jest.advanceTimersByTime(20);
        });
        expect(stickyNav).toHaveAttribute('data-sticky-visible', 'false');

        act(() => {
          jest.advanceTimersByTime(1000);
        });

        expect(stickyNav).toHaveAttribute('data-sticky-visible', 'false');
        expect(setAttribute).not.toHaveBeenCalledWith(
          'data-sticky-visible',
          'true',
        );
      });

      it('positions the bar before revealing it', () => {
        enableMotion();
        const { container } = render(articleNavigation, stickyOptions);
        const stickyNav = container.querySelector('[data-e2e="sticky-nav"]');

        scrollTo(SCROLLED_DOWN_Y);
        expect(stickyNav).not.toHaveStyle({ position: 'fixed' });

        scrollTo(REVEAL_Y, 1);
        expect(stickyNav).toHaveStyle({ position: 'fixed' });
        expect(stickyNav).toHaveStyle({ transform: 'translateY(-100%)' });
        expect(stickyNav).toHaveAttribute('data-sticky-visible', 'false');
        expect(stickyNav).toHaveAttribute('hidden');

        act(() => {
          jest.advanceTimersByTime(16);
        });
        expect(stickyNav).not.toHaveAttribute('hidden');
        expect(stickyNav).toHaveAttribute('data-sticky-visible', 'false');

        act(() => {
          jest.advanceTimersByTime(24);
        });
        expect(stickyNav).toHaveAttribute('data-sticky-visible', 'true');
        expect(stickyNav).toHaveStyle({ transform: 'translateY(0)' });
      });

      describe('when the bar reconnects with the standard navigation', () => {
        const expectReturnedToPageFlow = (stickyNav: Element | null) => {
          expect(stickyNav).not.toHaveStyle({ position: 'fixed' });
          expect(stickyNav?.parentElement).not.toHaveStyle({ height: '88px' });
          expect(stickyNav).not.toHaveAttribute('inert');
          expect(stickyNav).not.toHaveAttribute('aria-hidden');
        };

        it('returns a visible bar to the page flow straight away, without sliding out', () => {
          enableMotion();
          const { container } = render(articleNavigation, stickyOptions);
          const stickyNav = container.querySelector(
            '[data-e2e="sticky-nav"]',
          ) as HTMLElement;
          revealBar();
          expect(stickyNav).toHaveAttribute('data-sticky-visible', 'true');
          // Sliding out would make the bar inert and aria-hidden on the way.
          const slideOutMarkers = new MutationObserver(() => undefined);
          slideOutMarkers.observe(stickyNav, {
            attributes: true,
            attributeFilter: ['inert', 'aria-hidden'],
          });

          fireEvent.wheel(window, { deltaY: -100 });
          scrollTo(SLOT_REACHED_Y);

          expect(slideOutMarkers.takeRecords()).toHaveLength(0);
          expectReturnedToPageFlow(stickyNav);
          slideOutMarkers.disconnect();
        });

        it('returns a hidden but pinned bar to the page flow straight away', () => {
          enableMotion();
          const { container } = render(articleNavigation, stickyOptions);
          const stickyNav = container.querySelector('[data-e2e="sticky-nav"]');
          revealBar();
          scrollTo(HIDE_Y);
          expect(stickyNav).toHaveStyle({ position: 'fixed' });
          expect(stickyNav).toHaveAttribute('inert');

          scrollTo(SLOT_REACHED_Y);

          expectReturnedToPageFlow(stickyNav);
        });
      });

      it('reveals the bar again without flickering', () => {
        enableMotion();
        const { container } = render(articleNavigation, stickyOptions);
        const stickyNav = container.querySelector('[data-e2e="sticky-nav"]');
        revealBar();
        act(() => {
          jest.advanceTimersByTime(400);
        });
        scrollTo(HIDE_Y);
        act(() => {
          jest.advanceTimersByTime(400);
        });
        scrollTo(REVEAL_Y, 1);

        expect(stickyNav).not.toHaveAttribute('hidden');
        expect(stickyNav).toHaveAttribute('data-sticky-visible', 'false');
        act(() => {
          jest.advanceTimersByTime(40);
        });
        expect(stickyNav).toHaveAttribute('data-sticky-visible', 'true');
      });

      it('slides the bar out, staying pinned, when downward scrolling reaches the hide threshold', () => {
        enableMotion();
        const { container } = render(articleNavigation, stickyOptions);
        const stickyNav = container.querySelector('[data-e2e="sticky-nav"]');
        revealBar();
        scrollTo(HIDE_Y);
        act(() => {
          jest.advanceTimersByTime(400);
        });

        expect(stickyNav).toHaveAttribute('data-sticky-visible', 'false');
        expect(stickyNav).toHaveStyle({ position: 'fixed' });
        expect(stickyNav).toHaveStyle({ transform: 'translateY(-100%)' });
        expect(stickyNav).toHaveAttribute('inert');
        expect(stickyNav).toHaveAttribute('aria-hidden', 'true');
        expect(stickyNav?.parentElement).toHaveStyle({ height: '88px' });
      });

      it('keeps the bar visible and the dropdown open below the hide threshold', () => {
        const { container } = render(articleNavigation, stickyOptions);
        const stickyNav = container.querySelector('[data-e2e="sticky-nav"]');
        revealBar();
        const menuButton = screen.getByRole('button', { name: 'menu' });
        fireEvent.click(menuButton);

        scrollTo(HIDE_Y - 1);

        expect(menuButton).toHaveAttribute('aria-expanded', 'true');
        expect(stickyNav).toHaveAttribute('data-sticky-visible', 'true');
      });

      it('prevents vertical wheel scrolling over the dropdown while allowing horizontal navigation scrolling', () => {
        const { container, getByTestId } = render(
          articleNavigation,
          stickyOptions,
        );
        revealBar();
        fireEvent.click(screen.getByRole('button', { name: 'menu' }));

        const dropdown = getByTestId(dropdownTestId);
        const navigationRow = container.querySelector(
          '[data-e2e="scrollable-nav-secondary"]',
        );
        const dropdownWheelEvent = new WheelEvent('wheel', {
          deltaY: 80,
          bubbles: true,
          cancelable: true,
        });
        const navigationRowWheelEvent = new WheelEvent('wheel', {
          deltaX: 80,
          deltaY: 0,
          bubbles: true,
          cancelable: true,
        });

        dropdown.dispatchEvent(dropdownWheelEvent);
        navigationRow?.dispatchEvent(navigationRowWheelEvent);

        expect(dropdownWheelEvent.defaultPrevented).toBe(true);
        expect(navigationRowWheelEvent.defaultPrevented).toBe(false);
      });

      describe('dropdown scrolling', () => {
        const originalSupports = window.CSS.supports;
        const mockCssSupports = (
          supports: typeof window.CSS.supports | undefined,
        ) =>
          Object.defineProperty(window.CSS, 'supports', {
            configurable: true,
            writable: true,
            value: supports,
          });

        beforeEach(() => {
          mockCssSupports(jest.fn().mockReturnValue(true));
        });

        afterEach(() => {
          mockCssSupports(originalSupports);
        });

        const setDropdownHeights = (
          dropdown: HTMLElement,
          {
            scrollHeight,
            clientHeight,
          }: { scrollHeight: number; clientHeight: number },
        ) => {
          Object.defineProperty(dropdown, 'scrollHeight', {
            configurable: true,
            value: scrollHeight,
          });
          Object.defineProperty(dropdown, 'clientHeight', {
            configurable: true,
            value: clientHeight,
          });
        };

        const setScrollTop = (dropdown: HTMLElement, scrollTop: number) =>
          Object.defineProperty(dropdown, 'scrollTop', {
            configurable: true,
            writable: true,
            value: scrollTop,
          });

        const renderOpenDropdown = () => {
          const { container, getByTestId, rerender } = render(
            articleNavigation,
            stickyOptions,
          );
          revealBar();
          const menuButton = screen.getByRole('button', { name: 'menu' });
          fireEvent.click(menuButton);
          const scrollableDropdown = getByTestId(dropdownTestId)
            .parentElement as HTMLElement;
          return {
            stickyNav: container.querySelector('[data-e2e="sticky-nav"]'),
            menuButton,
            scrollableDropdown,
            rerender,
          };
        };

        const dispatchGesture = (
          target: HTMLElement,
          gesture: 'wheel' | 'touchmove',
        ) => {
          const event =
            gesture === 'wheel'
              ? new WheelEvent('wheel', {
                  deltaY: 80,
                  bubbles: true,
                  cancelable: true,
                })
              : new TouchEvent('touchmove', {
                  bubbles: true,
                  cancelable: true,
                });
          target.dispatchEvent(event);
          return event;
        };

        it.each(['wheel', 'touchmove'] as const)(
          'allows %s gestures within an overflowing dropdown',
          gesture => {
            const { scrollableDropdown } = renderOpenDropdown();
            setDropdownHeights(scrollableDropdown, {
              scrollHeight: 600,
              clientHeight: 400,
            });

            expect(
              dispatchGesture(scrollableDropdown, gesture).defaultPrevented,
            ).toBe(false);
          },
        );

        it.each(['wheel', 'touchmove'] as const)(
          'prevents %s gestures within a non-overflowing dropdown',
          gesture => {
            const { scrollableDropdown } = renderOpenDropdown();
            setDropdownHeights(scrollableDropdown, {
              scrollHeight: 400,
              clientHeight: 400,
            });

            expect(
              dispatchGesture(scrollableDropdown, gesture).defaultPrevented,
            ).toBe(true);
          },
        );

        it.each([
          { outcome: 'prevents', heightDifference: 1, isPrevented: true },
          { outcome: 'allows', heightDifference: 2, isPrevented: false },
        ])(
          '$outcome wheel events when the dropdown overflows by $heightDifference px',
          ({ heightDifference, isPrevented }) => {
            const { scrollableDropdown } = renderOpenDropdown();
            setDropdownHeights(scrollableDropdown, {
              scrollHeight: 400 + heightDifference,
              clientHeight: 400,
            });

            expect(
              dispatchGesture(scrollableDropdown, 'wheel').defaultPrevented,
            ).toBe(isPrevented);
          },
        );

        it('reassesses dropdown overflow on each scroll gesture', () => {
          const { scrollableDropdown } = renderOpenDropdown();
          setDropdownHeights(scrollableDropdown, {
            scrollHeight: 600,
            clientHeight: 400,
          });
          expect(
            dispatchGesture(scrollableDropdown, 'wheel').defaultPrevented,
          ).toBe(false);

          setDropdownHeights(scrollableDropdown, {
            scrollHeight: 400,
            clientHeight: 400,
          });
          expect(
            dispatchGesture(scrollableDropdown, 'wheel').defaultPrevented,
          ).toBe(true);
        });

        it('stops preventing wheel gestures when the dropdown closes', () => {
          const { scrollableDropdown, menuButton } = renderOpenDropdown();
          setDropdownHeights(scrollableDropdown, {
            scrollHeight: 400,
            clientHeight: 400,
          });
          fireEvent.click(menuButton);

          expect(
            dispatchGesture(scrollableDropdown, 'wheel').defaultPrevented,
          ).toBe(false);
        });

        it('keeps the navigation visible and the dropdown open when a wheel gesture does not scroll the page', () => {
          const { stickyNav, menuButton, scrollableDropdown } =
            renderOpenDropdown();
          setDropdownHeights(scrollableDropdown, {
            scrollHeight: 600,
            clientHeight: 400,
          });

          dispatchGesture(scrollableDropdown, 'wheel');
          act(() => {
            jest.advanceTimersByTime(100);
          });

          expect(menuButton).toHaveAttribute('aria-expanded', 'true');
          expect(stickyNav).toHaveAttribute('data-sticky-visible', 'true');
        });

        it('closes the dropdown and hides the sticky nav when scrolling down outside the dropdown', () => {
          const { stickyNav, menuButton, scrollableDropdown } =
            renderOpenDropdown();
          setDropdownHeights(scrollableDropdown, {
            scrollHeight: 600,
            clientHeight: 400,
          });

          fireEvent.wheel(window, { deltaY: 100 });
          scrollTo(HIDE_Y);

          expect(menuButton).toHaveAttribute('aria-expanded', 'false');
          expect(stickyNav).toHaveAttribute('data-sticky-visible', 'false');
        });

        it('only applies the dropdown scrolling styles while the navigation is pinned', () => {
          const { container, getByTestId } = render(
            articleNavigation,
            stickyOptions,
          );
          const stickyNav = container.querySelector(
            '[data-e2e="sticky-nav"]',
          ) as HTMLElement;
          const dropdown = getByTestId(dropdownTestId)
            .parentElement as HTMLElement;
          const scrollingRule = {
            target: ` .${STICKY_DROPDOWN_CLASS_NAME}`,
            media: `not all and (max-height: ${STICKY_MIN_VIEWPORT_HEIGHT - 1}px)`,
          };

          expect(dropdown).toHaveClass(STICKY_DROPDOWN_CLASS_NAME);
          expect(stickyNav).not.toHaveStyleRule(
            'overflow-y',
            'auto',
            scrollingRule,
          );

          revealBar();
          expect(stickyNav).toHaveStyleRule(
            'overflow-y',
            'auto',
            scrollingRule,
          );

          fireEvent.wheel(window, { deltaY: -100 });
          scrollTo(SLOT_REACHED_Y);
          expect(stickyNav).not.toHaveStyleRule(
            'overflow-y',
            'auto',
            scrollingRule,
          );
        });

        it.each([
          {
            route: 'the menu button',
            close: () =>
              fireEvent.click(screen.getByRole('button', { name: 'menu' })),
          },
          {
            route: 'Escape',
            close: () => fireEvent.keyDown(document, { key: 'Escape' }),
          },
          {
            route: 'scrolling the sticky navigation out of view',
            close: () => {
              fireEvent.wheel(window, { deltaY: 100 });
              scrollTo(HIDE_Y);
              revealBar();
            },
          },
        ])(
          'resets the dropdown scroll position on reopening after closing via $route',
          ({ close }) => {
            const { scrollableDropdown } = renderOpenDropdown();
            setScrollTop(scrollableDropdown, 120);

            close();
            expect(scrollableDropdown.scrollTop).toBe(120);

            fireEvent.click(screen.getByRole('button', { name: 'menu' }));

            expect(scrollableDropdown.scrollTop).toBe(0);
          },
        );

        it('keeps the scroll position when the navigation re-renders while the dropdown is open', () => {
          const { scrollableDropdown, rerender } = renderOpenDropdown();
          setScrollTop(scrollableDropdown, 120);

          rerender(
            <>
              <CanonicalNavigation {...navigationProps} />
              <main>
                <h1>Article headline</h1>
                <p>Image caption before the article body</p>
                <p data-sticky-nav-anchor>First line of article body text</p>
              </main>
            </>,
          );

          expect(screen.getByTestId(dropdownTestId).parentElement).toBe(
            scrollableDropdown,
          );
          expect(scrollableDropdown.scrollTop).toBe(120);
        });

        describe('without overscroll-behavior support', () => {
          const OVERFLOW = { scrollHeight: 600, clientHeight: 400 };
          const MAX_SCROLL_TOP = OVERFLOW.scrollHeight - OVERFLOW.clientHeight;

          const renderOverflowingDropdown = (scrollTop: number) => {
            const rendered = renderOpenDropdown();
            setDropdownHeights(rendered.scrollableDropdown, OVERFLOW);
            setScrollTop(rendered.scrollableDropdown, scrollTop);
            return rendered;
          };

          const isWheelPrevented = (dropdown: HTMLElement, deltaY: number) =>
            !fireEvent.wheel(dropdown, { deltaY });

          const isTouchMovePrevented = (
            dropdown: HTMLElement,
            clientY: number,
          ) => !fireEvent.touchMove(dropdown, { touches: [{ clientY }] });

          const touchStart = (dropdown: HTMLElement, clientY: number) =>
            fireEvent.touchStart(dropdown, { touches: [{ clientY }] });

          beforeEach(() => {
            mockCssSupports(jest.fn().mockReturnValue(false));
          });

          it.each([
            {
              outcome: 'prevents',
              position: 'top',
              scrollTop: 0,
              deltaY: -50,
              isPrevented: true,
            },
            {
              outcome: 'allows',
              position: 'top',
              scrollTop: 0,
              deltaY: 50,
              isPrevented: false,
            },
            {
              outcome: 'prevents',
              position: 'bottom',
              scrollTop: MAX_SCROLL_TOP,
              deltaY: 50,
              isPrevented: true,
            },
            {
              outcome: 'allows',
              position: 'bottom',
              scrollTop: MAX_SCROLL_TOP,
              deltaY: -50,
              isPrevented: false,
            },
            {
              outcome: 'allows',
              position: 'middle',
              scrollTop: 100,
              deltaY: -50,
              isPrevented: false,
            },
            {
              outcome: 'allows',
              position: 'middle',
              scrollTop: 100,
              deltaY: 50,
              isPrevented: false,
            },
            {
              outcome: 'prevents',
              position: 'fractional top',
              scrollTop: 0.6,
              deltaY: -50,
              isPrevented: true,
            },
            {
              outcome: 'prevents',
              position: 'fractional bottom',
              scrollTop: MAX_SCROLL_TOP - 0.6,
              deltaY: 50,
              isPrevented: true,
            },
          ])(
            '$outcome wheel scrolling with deltaY $deltaY at the $position of the dropdown',
            ({ scrollTop, deltaY, isPrevented }) => {
              const { scrollableDropdown } =
                renderOverflowingDropdown(scrollTop);

              expect(isWheelPrevented(scrollableDropdown, deltaY)).toBe(
                isPrevented,
              );
            },
          );

          it.each([
            { position: 'top', scrollTop: 0, endY: 150, isPrevented: true },
            { position: 'top', scrollTop: 0, endY: 50, isPrevented: false },
            {
              position: 'bottom',
              scrollTop: MAX_SCROLL_TOP,
              endY: 50,
              isPrevented: true,
            },
            {
              position: 'bottom',
              scrollTop: MAX_SCROLL_TOP,
              endY: 150,
              isPrevented: false,
            },
            {
              position: 'middle',
              scrollTop: 100,
              endY: 150,
              isPrevented: false,
            },
            {
              position: 'middle',
              scrollTop: 100,
              endY: 50,
              isPrevented: false,
            },
            {
              position: 'fractional top',
              scrollTop: 0.6,
              endY: 150,
              isPrevented: true,
            },
            {
              position: 'fractional bottom',
              scrollTop: MAX_SCROLL_TOP - 0.6,
              endY: 50,
              isPrevented: true,
            },
          ])(
            '$outcome touch movement from 100 to $endY at the $position of the dropdown',
            ({ scrollTop, endY, isPrevented }) => {
              const { scrollableDropdown } =
                renderOverflowingDropdown(scrollTop);

              touchStart(scrollableDropdown, 100);

              expect(isTouchMovePrevented(scrollableDropdown, endY)).toBe(
                isPrevented,
              );
            },
          );

          it('uses the latest scroll direction when a touch gesture changes direction', () => {
            const { scrollableDropdown } = renderOverflowingDropdown(100);

            touchStart(scrollableDropdown, 100);
            expect(isTouchMovePrevented(scrollableDropdown, 150)).toBe(false);

            setScrollTop(scrollableDropdown, 0);
            expect(isTouchMovePrevented(scrollableDropdown, 120)).toBe(false);
            expect(isTouchMovePrevented(scrollableDropdown, 160)).toBe(true);
          });

          it('allows touch movement when the scroll direction cannot be determined', () => {
            const { scrollableDropdown } = renderOverflowingDropdown(0);

            expect(isTouchMovePrevented(scrollableDropdown, 150)).toBe(false);
            expect(
              !fireEvent.touchMove(scrollableDropdown, { touches: [] }),
            ).toBe(false);
          });

          it('continues tracking touch movement when the dropdown content fits within the available space', () => {
            const { scrollableDropdown } = renderOpenDropdown();
            setScrollTop(scrollableDropdown, 0);
            setDropdownHeights(scrollableDropdown, {
              scrollHeight: 400,
              clientHeight: 400,
            });
            touchStart(scrollableDropdown, 100);
            isTouchMovePrevented(scrollableDropdown, 200);

            setDropdownHeights(scrollableDropdown, OVERFLOW);

            expect(isTouchMovePrevented(scrollableDropdown, 190)).toBe(false);
          });

          it('uses the fallback when CSS.supports is unavailable', () => {
            mockCssSupports(undefined);
            const { scrollableDropdown } = renderOverflowingDropdown(0);

            expect(isWheelPrevented(scrollableDropdown, -50)).toBe(true);
          });

          it('stops preventing boundary gestures once the dropdown closes', () => {
            const { scrollableDropdown, menuButton } =
              renderOverflowingDropdown(0);
            fireEvent.click(menuButton);

            expect(isWheelPrevented(scrollableDropdown, -50)).toBe(false);
            touchStart(scrollableDropdown, 100);
            expect(isTouchMovePrevented(scrollableDropdown, 150)).toBe(false);
          });
        });

        describe('with overscroll-behavior support', () => {
          it('does not prevent boundary scroll gestures when native scroll containment is supported', () => {
            const { scrollableDropdown } = renderOpenDropdown();
            setDropdownHeights(scrollableDropdown, {
              scrollHeight: 600,
              clientHeight: 400,
            });
            setScrollTop(scrollableDropdown, 0);

            expect(window.CSS.supports).toHaveBeenCalledWith(
              'overscroll-behavior',
              'contain',
            );
            expect(fireEvent.wheel(scrollableDropdown, { deltaY: -50 })).toBe(
              true,
            );
            fireEvent.touchStart(scrollableDropdown, {
              touches: [{ clientY: 100 }],
            });
            expect(
              fireEvent.touchMove(scrollableDropdown, {
                touches: [{ clientY: 150 }],
              }),
            ).toBe(true);
          });
        });
      });

      it('closes the dropdown and hides the navigation when downward scrolling reaches the hide threshold', () => {
        const { container } = render(articleNavigation, stickyOptions);
        const stickyNav = container.querySelector('[data-e2e="sticky-nav"]');
        revealBar();
        const menuButton = screen.getByRole('button', { name: 'menu' });
        fireEvent.click(menuButton);

        fireEvent.wheel(window, { deltaY: 100 });
        scrollTo(HIDE_Y);

        expect(menuButton).toHaveAttribute('aria-expanded', 'false');
        expect(stickyNav).toHaveAttribute('data-sticky-visible', 'false');
      });

      it('resets the secondary scroll position when the bar reconnects', () => {
        const { container } = render(articleNavigation, stickyOptions);
        revealBar();
        const secondaryScroll = container.querySelector(
          '[data-e2e="scrollable-nav-secondary"]',
        ) as HTMLElement;
        secondaryScroll.scrollLeft = 120;

        fireEvent.wheel(window, { deltaY: -100 });
        scrollTo(SLOT_REACHED_Y);

        expect(secondaryScroll.scrollLeft).toBe(0);
      });

      it('resets the secondary scroll position when the bar hides but remains pinned', () => {
        const { container } = render(articleNavigation, stickyOptions);
        const stickyNav = container.querySelector('[data-e2e="sticky-nav"]');
        revealBar();
        const secondaryScroll = container.querySelector(
          '[data-e2e="scrollable-nav-secondary"]',
        ) as HTMLElement;
        secondaryScroll.scrollLeft = 120;

        scrollTo(HIDE_Y);

        expect(stickyNav).toHaveAttribute('data-sticky-visible', 'false');
        expect(stickyNav).toHaveStyle({ position: 'fixed' });
        expect(secondaryScroll.scrollLeft).toBe(0);
      });

      it('resets the secondary scroll position each time the navigation hides', () => {
        const { container } = render(articleNavigation, stickyOptions);
        const secondaryScroll = container.querySelector(
          '[data-e2e="scrollable-nav-secondary"]',
        ) as HTMLElement;

        revealBar();
        secondaryScroll.scrollLeft = 120;
        scrollTo(HIDE_Y);
        expect(secondaryScroll.scrollLeft).toBe(0);

        revealBar();
        secondaryScroll.scrollLeft = 80;
        scrollTo(HIDE_Y);
        expect(secondaryScroll.scrollLeft).toBe(0);
      });
    });

    describe('keyboard navigation and focus management', () => {
      it('keeps the sticky navigation bar and its open dropdown menu on screen while tabbing through it', () => {
        const { container } = render(articleNavigation, stickyOptions);
        const stickyNav = container.querySelector('[data-e2e="sticky-nav"]');
        revealBar();
        const menuButton = screen.getByRole('button', { name: 'menu' });
        fireEvent.click(menuButton);
        fireEvent.keyDown(window, { key: 'Tab' });
        scrollTo(REVEAL_Y - 1);

        expect(stickyNav).toHaveAttribute('data-sticky-visible', 'true');
        expect(stickyNav).not.toHaveAttribute('inert');
        expect(stickyNav).toHaveStyle({ position: 'fixed' });
        expect(menuButton).toHaveAttribute('aria-expanded', 'true');
      });

      it('closes the canonical navigation dropdown when sticky navigation appears', () => {
        const { container } = render(articleNavigation, stickyOptions);
        const menuButtons = screen.getAllByRole('button', { name: 'menu' });
        const originalMenuButton = menuButtons[0];
        fireEvent.click(originalMenuButton);
        expect(originalMenuButton).toHaveAttribute('aria-expanded', 'true');

        fireEvent.wheel(window, { deltaY: 100 });
        revealBar();

        expect(
          container.querySelector('[data-e2e="sticky-nav"]'),
        ).toHaveAttribute('data-sticky-visible', 'true');
        expect(originalMenuButton).toHaveAttribute('aria-expanded', 'false');
        expect(
          container.querySelector(
            '[data-e2e="sticky-nav"] button[aria-label="menu"]',
          ),
        ).toHaveAttribute('aria-expanded', 'false');
      });

      it('hides sticky navigation after the focus settle window expires without further scrolling', () => {
        jest.spyOn(window, 'scrollBy').mockImplementation(() => undefined);
        const { container } = render(
          <>
            {articleNavigation}
            <a href="/top-of-page">Top of page link</a>
          </>,
          stickyOptions,
        );
        const stickyNav = container.querySelector('[data-e2e="sticky-nav"]');
        revealBar();
        const menuButton = screen.getByRole('button', { name: 'menu' });
        fireEvent.click(menuButton);
        fireEvent.keyDown(window, { key: 'Tab' });
        screen.getByRole('link', { name: 'Top of page link' }).focus();

        // Tab carrying focus onto an element back at the top of the page is
        // a real, deliberate scroll, not an incidental nudge — but it still
        // happens to fall inside the suppression window set by that same
        // Tab press, which is the scenario this test exercises.
        scrollTo(0);

        expect(stickyNav).toHaveAttribute('data-sticky-visible', 'true');

        // No further scroll event arrives once the reader has landed on the
        // link — only the suppression window elapsing should prompt the bar
        // to re-check itself against where the scroll actually ended up.
        act(() => {
          jest.advanceTimersByTime(400);
        });

        expect(stickyNav).toHaveAttribute('data-sticky-visible', 'false');
      });

      it.each([
        'focus leaves navigation',
        'the reader uses the mouse wheel',
        'the reader presses outside navigation',
        'the reader scrolls by touch',
      ])(
        'keeps focused navigation accessible at the page top until %s',
        releaseAction => {
          const { container } = render(
            <>
              {articleNavigation}
              <a href="/article-link">Article link</a>
            </>,
            stickyOptions,
          );
          revealBar();
          const stickyNav = container.querySelector(
            '[data-e2e="sticky-nav"]',
          ) as HTMLElement;
          const menuButton = screen.getByRole('button', { name: 'menu' });
          const articleLink = screen.getByRole('link', {
            name: 'Article link',
          });
          menuButton.focus();
          const setAttribute = jest.spyOn(stickyNav, 'setAttribute');

          scrollTo(0);
          act(() => {
            jest.advanceTimersByTime(3000);
          });

          expect(stickyNav).toHaveAttribute('data-sticky-visible', 'true');
          expect(stickyNav).toHaveStyle({ position: 'fixed' });
          expect(menuButton).toHaveFocus();
          expect(stickyNav).not.toHaveAttribute('inert');
          expect(stickyNav).not.toHaveAttribute('aria-hidden');
          expect(setAttribute).not.toHaveBeenCalledWith(
            'inert',
            expect.anything(),
          );
          expect(setAttribute).not.toHaveBeenCalledWith('aria-hidden', 'true');

          fireEvent.click(menuButton);
          expect(menuButton).toHaveAttribute('aria-expanded', 'true');

          if (releaseAction === 'focus leaves navigation') articleLink.focus();
          else if (releaseAction === 'the reader presses outside navigation')
            fireEvent.pointerDown(articleLink);
          else if (releaseAction === 'the reader scrolls by touch') {
            fireEvent.touchStart(articleLink, {
              touches: [{ clientX: 0, clientY: 0 }],
            });
            fireEvent.touchMove(articleLink, {
              touches: [{ clientX: 0, clientY: 100 }],
            });
          } else fireEvent.wheel(articleLink, { deltaY: -100 });
          act(() => {
            jest.advanceTimersByTime(
              releaseAction === 'focus leaves navigation' ? 500 : 20,
            );
          });

          expect(stickyNav).toHaveAttribute('data-sticky-visible', 'false');
          expect(menuButton).toHaveAttribute('aria-expanded', 'false');

          act(() => {
            jest.advanceTimersByTime(400);
          });

          expect(stickyNav).not.toHaveStyle({ position: 'fixed' });
          expect(stickyNav.parentElement).not.toHaveStyle({ height: '88px' });
          expect(stickyNav).not.toHaveAttribute('inert');
          expect(stickyNav).not.toHaveAttribute('aria-hidden');
          if (releaseAction === 'focus leaves navigation')
            expect(articleLink).toHaveFocus();
          else expect(menuButton).toHaveFocus();
        },
      );

      it('keeps the menu accessible when Safari reports a scroll to the page top before focusing its button', () => {
        const { container } = render(articleNavigation, stickyOptions);
        revealBar();
        const stickyNav = container.querySelector(
          '[data-e2e="sticky-nav"]',
        ) as HTMLElement;
        const menuButton = screen.getByRole('button', { name: 'menu' });
        const setAttribute = jest.spyOn(stickyNav, 'setAttribute');

        act(() => {
          Object.defineProperty(window, 'scrollY', {
            configurable: true,
            value: 0,
          });
          fireEvent.scroll(window);
          jest.advanceTimersByTime(20);
        });

        expect(stickyNav).toHaveAttribute('data-sticky-visible', 'true');
        expect(stickyNav).not.toHaveAttribute('inert');
        expect(stickyNav).not.toHaveAttribute('aria-hidden');

        act(() => {
          jest.advanceTimersByTime(100);
        });
        expect(stickyNav).toHaveAttribute('data-sticky-visible', 'true');

        act(() => menuButton.focus());
        fireEvent.click(menuButton);
        act(() => {
          jest.advanceTimersByTime(20);
        });
        act(() => {
          jest.advanceTimersByTime(3000);
        });

        expect(stickyNav).toHaveAttribute('data-sticky-visible', 'true');
        expect(stickyNav).toHaveStyle({ position: 'fixed' });
        expect(menuButton).toHaveFocus();
        expect(menuButton).toHaveAttribute('aria-expanded', 'true');
        expect(stickyNav).not.toHaveAttribute('inert');
        expect(stickyNav).not.toHaveAttribute('aria-hidden');
        expect(setAttribute).not.toHaveBeenCalledWith(
          'inert',
          expect.anything(),
        );
        expect(setAttribute).not.toHaveBeenCalledWith('aria-hidden', 'true');
      });

      it('returns to canonical navigation when the focus settle window expires without a focus event', () => {
        const { container } = render(articleNavigation, stickyOptions);
        revealBar();
        const stickyNav = container.querySelector('[data-e2e="sticky-nav"]');
        const menuButton = screen.getByRole('button', { name: 'menu' });
        fireEvent.click(menuButton);
        menuButton.blur();
        act(() => {
          jest.advanceTimersByTime(500);
        });

        scrollTo(0);

        expect(stickyNav).toHaveAttribute('data-sticky-visible', 'true');
        expect(stickyNav).not.toHaveAttribute('inert');
        expect(stickyNav).not.toHaveAttribute('aria-hidden');
        expect(menuButton).toHaveAttribute('aria-expanded', 'true');

        act(() => {
          jest.advanceTimersByTime(500);
        });
        expect(stickyNav).toHaveAttribute('data-sticky-visible', 'false');
        act(() => {
          jest.advanceTimersByTime(400);
        });

        expect(stickyNav).not.toHaveStyle({ position: 'fixed' });
        expect(stickyNav?.parentElement).not.toHaveStyle({ height: '88px' });
        expect(menuButton).toHaveAttribute('aria-expanded', 'false');
      });

      // The scroll handler can unpin the bar just before the browser reports
      // focus arriving on one of its controls. Sliding away would make the
      // bar inert and drop that focus, so it must stay in place, and the next
      // focus-driven check must be able to pin it again.
      it('restores the pinned state when focus arrives before unpinning completes', () => {
        const { container } = render(articleNavigation, stickyOptions);
        revealBar();
        const stickyNav = container.querySelector(
          '[data-e2e="sticky-nav"]',
        ) as HTMLElement;
        const menuButton = screen.getByRole('button', { name: 'menu' });
        // A deliberate scroll means the unpin is applied straight away
        // instead of being deferred to wait for focus.
        fireEvent.wheel(window, { deltaY: -100 });

        // Focus lands before React has committed the unpin.
        act(() => {
          Object.defineProperty(window, 'scrollY', {
            configurable: true,
            value: 0,
          });
          fireEvent.scroll(window);
          jest.advanceTimersByTime(20);
          menuButton.focus();
        });

        expect(stickyNav).toHaveStyle({ position: 'fixed' });
        expect(stickyNav).not.toHaveAttribute('inert');
        expect(stickyNav).not.toHaveAttribute('aria-hidden');
        expect(menuButton).toHaveFocus();

        act(() => {
          jest.advanceTimersByTime(20);
        });
        act(() => {
          jest.advanceTimersByTime(3000);
        });

        expect(stickyNav).toHaveAttribute('data-sticky-visible', 'true');
        expect(stickyNav).toHaveStyle({ position: 'fixed' });
        expect(stickyNav).not.toHaveAttribute('inert');
        expect(stickyNav).not.toHaveAttribute('aria-hidden');
        expect(menuButton).toHaveFocus();
      });

      describe('interacting with focused navigation at the page top', () => {
        const renderFocusedNavigation = () => {
          const { container } = render(
            <>
              {articleNavigation}
              <a href="/article-link">Article link</a>
            </>,
            stickyOptions,
          );
          revealBar();
          const stickyNav = container.querySelector(
            '[data-e2e="sticky-nav"]',
          ) as HTMLElement;
          const menuButton = screen.getByRole('button', { name: 'menu' });
          menuButton.focus();
          scrollTo(0);
          act(() => {
            jest.advanceTimersByTime(3000);
          });
          return { stickyNav, menuButton };
        };

        it.each([
          { key: 'Enter', name: 'Enter' },
          { key: ' ', name: 'Space' },
        ])(
          'keeps navigation visible when $name opens the focused menu',
          ({ key }) => {
            const { stickyNav, menuButton } = renderFocusedNavigation();

            fireEvent.keyDown(menuButton, { key });
            if (key === 'Enter') fireEvent.click(menuButton);
            act(() => {
              jest.advanceTimersByTime(20);
            });
            fireEvent.keyUp(menuButton, { key });
            if (key === ' ') fireEvent.click(menuButton);
            act(() => {
              jest.advanceTimersByTime(20);
            });

            expect(stickyNav).toHaveAttribute('data-sticky-visible', 'true');
            expect(stickyNav).not.toHaveAttribute('inert');
            expect(stickyNav).not.toHaveAttribute('aria-hidden');
            expect(menuButton).toHaveFocus();
            expect(menuButton).toHaveAttribute('aria-expanded', 'true');
          },
        );

        it.each([
          { key: 'Control', ctrlKey: true },
          { key: 'Alt', altKey: true },
          { key: 'Meta', metaKey: true },
          { key: 'ArrowDown', ctrlKey: true, altKey: true },
          { key: 'f', metaKey: true },
        ])('keeps navigation focused while handling $key shortcuts', event => {
          const { stickyNav, menuButton } = renderFocusedNavigation();

          fireEvent.keyDown(menuButton, event);
          act(() => {
            jest.advanceTimersByTime(20);
          });

          expect(stickyNav).toHaveAttribute('data-sticky-visible', 'true');
          expect(stickyNav).not.toHaveAttribute('inert');
          expect(menuButton).toHaveFocus();
        });

        it('closes the dropdown on Escape while retaining focus on the menu button', () => {
          const { stickyNav, menuButton } = renderFocusedNavigation();
          fireEvent.click(menuButton);

          fireEvent.keyDown(menuButton, { key: 'Escape' });
          act(() => {
            jest.advanceTimersByTime(20);
          });

          expect(menuButton).toHaveAttribute('aria-expanded', 'false');
          expect(menuButton).toHaveFocus();
          expect(stickyNav).toHaveAttribute('data-sticky-visible', 'true');
          expect(stickyNav).not.toHaveAttribute('inert');
        });

        it('keeps the dropdown available while Shift+Tab moves backward through its links and back to the menu button', () => {
          const { stickyNav, menuButton } = renderFocusedNavigation();
          fireEvent.click(menuButton);
          const [firstLink, secondLink] = Array.from(
            stickyNav.querySelectorAll<HTMLAnchorElement>(
              `[data-testid="${dropdownTestId}"] a`,
            ),
          );
          fireEvent.keyDown(menuButton, { key: 'Tab' });
          fireEvent.keyDown(firstLink, { key: 'Tab' });
          expect(secondLink).toHaveFocus();

          [
            [secondLink, firstLink],
            [firstLink, menuButton],
          ].forEach(([current, previous]) => {
            fireEvent.keyDown(current, { key: 'Tab', shiftKey: true });
            act(() => {
              jest.advanceTimersByTime(20);
            });

            expect(previous).toHaveFocus();
            expect(menuButton).toHaveAttribute('aria-expanded', 'true');
            expect(stickyNav).toHaveAttribute('data-sticky-visible', 'true');
            expect(stickyNav).not.toHaveAttribute('inert');
            expect(stickyNav).not.toHaveAttribute('aria-hidden');
          });
        });

        it.each(['wheel', 'touch'])(
          'retains focused navigation during horizontal %s gestures but hides it during vertical scrolling',
          gesture => {
            const { stickyNav, menuButton } = renderFocusedNavigation();
            fireEvent.click(menuButton);
            const navigationRow = stickyNav.querySelector(
              '[data-e2e="scrollable-nav-secondary"]',
            ) as HTMLElement;

            if (gesture === 'wheel')
              fireEvent.wheel(navigationRow, { deltaX: 80, deltaY: 0 });
            else {
              fireEvent.touchStart(navigationRow, {
                touches: [{ clientX: 100, clientY: 100 }],
              });
              fireEvent.touchMove(navigationRow, {
                touches: [{ clientX: 20, clientY: 100 }],
              });
            }
            act(() => {
              jest.advanceTimersByTime(20);
            });

            expect(menuButton).toHaveFocus();
            expect(menuButton).toHaveAttribute('aria-expanded', 'true');
            expect(stickyNav).toHaveAttribute('data-sticky-visible', 'true');
            expect(stickyNav).not.toHaveAttribute('inert');

            if (gesture === 'wheel')
              fireEvent.wheel(navigationRow, { deltaX: 0, deltaY: 80 });
            else {
              fireEvent.touchStart(navigationRow, {
                touches: [{ clientX: 20, clientY: 100 }],
              });
              fireEvent.touchMove(navigationRow, {
                touches: [{ clientX: 20, clientY: 20 }],
              });
            }
            act(() => {
              jest.advanceTimersByTime(20);
            });

            expect(menuButton).toHaveAttribute('aria-expanded', 'false');
            expect(stickyNav).toHaveAttribute('data-sticky-visible', 'false');
          },
        );

        it('retains focus when a control prevents the default scroll action', () => {
          const { stickyNav, menuButton } = renderFocusedNavigation();
          menuButton.addEventListener('keydown', event =>
            event.preventDefault(),
          );
          const event = new KeyboardEvent('keydown', {
            key: 'ArrowDown',
            bubbles: true,
            cancelable: true,
          });

          fireEvent(menuButton, event);
          act(() => {
            jest.advanceTimersByTime(20);
          });

          expect(event.defaultPrevented).toBe(true);
          expect(stickyNav).toHaveAttribute('data-sticky-visible', 'true');
          expect(stickyNav).not.toHaveAttribute('inert');
          expect(menuButton).toHaveFocus();
        });

        it('opens the dropdown on pointer activation of the focused menu button', () => {
          const { stickyNav, menuButton } = renderFocusedNavigation();

          fireEvent.pointerDown(menuButton);
          fireEvent.pointerUp(menuButton);
          fireEvent.click(menuButton);
          act(() => {
            jest.advanceTimersByTime(20);
          });

          expect(menuButton).toHaveAttribute('aria-expanded', 'true');
          expect(menuButton).toHaveFocus();
          expect(stickyNav).toHaveAttribute('data-sticky-visible', 'true');
          expect(stickyNav).not.toHaveAttribute('inert');
        });

        it('still treats Space on an article link as deliberate page scrolling', () => {
          const { stickyNav } = renderFocusedNavigation();
          const articleLink = screen.getByRole('link', {
            name: 'Article link',
          });
          articleLink.focus();

          fireEvent.keyDown(articleLink, { key: ' ' });
          scrollTo(SLOT_REACHED_Y);

          expect(stickyNav).toHaveAttribute('data-sticky-visible', 'false');
        });
      });

      it('continues to treat wheel momentum as deliberate scrolling after more than 400ms', () => {
        const { container } = render(articleNavigation, stickyOptions);
        revealBar();
        const stickyNav = container.querySelector('[data-e2e="sticky-nav"]');
        fireEvent.wheel(window, { deltaY: -100 });

        [SLOT_REACHED_Y + 200, SLOT_REACHED_Y + 100].forEach(scrollY => {
          act(() => {
            jest.advanceTimersByTime(200);
          });
          scrollTo(scrollY);
        });

        act(() => {
          jest.advanceTimersByTime(200);
        });
        scrollTo(SLOT_REACHED_Y);

        expect(stickyNav).toHaveAttribute('data-sticky-visible', 'false');
      });

      it('keeps the focused dropdown open during reconnection until deliberate scrolling occurs', () => {
        const { container } = render(articleNavigation, stickyOptions);
        revealBar();
        const stickyNav = container.querySelector('[data-e2e="sticky-nav"]');
        const menuButton = screen.getByRole('button', { name: 'menu' });
        menuButton.focus();
        fireEvent.click(menuButton);

        scrollTo(SLOT_REACHED_Y);
        act(() => {
          jest.advanceTimersByTime(3000);
        });

        expect(stickyNav).toHaveAttribute('data-sticky-visible', 'true');
        expect(stickyNav).toHaveStyle({ position: 'fixed' });
        expect(menuButton).toHaveAttribute('aria-expanded', 'true');
        expect(menuButton).toHaveFocus();
        expect(stickyNav).not.toHaveAttribute('inert');
        expect(stickyNav).not.toHaveAttribute('aria-hidden');

        fireEvent.wheel(window, { deltaY: -100 });
        scrollTo(SLOT_REACHED_Y - 2);

        expect(stickyNav).toHaveAttribute('data-sticky-visible', 'false');
        expect(stickyNav).not.toHaveStyle({ position: 'fixed' });
        expect(stickyNav?.parentElement).not.toHaveStyle({ height: '88px' });
        expect(menuButton).toHaveAttribute('aria-expanded', 'false');
      });

      it('reveals sticky navigation through keyboard-only scrolling', () => {
        const { container } = render(articleNavigation, stickyOptions);
        fireEvent.keyDown(window, { key: 'Tab' });
        act(() => {
          jest.advanceTimersByTime(500);
        });
        fireEvent.keyDown(window, { key: 'PageDown' });
        scrollTo(SCROLLED_DOWN_Y);
        fireEvent.keyDown(window, { key: 'PageUp' });
        scrollTo(REVEAL_Y);

        expect(
          container.querySelector('[data-e2e="sticky-nav"]'),
        ).toHaveAttribute('data-sticky-visible', 'true');
      });

      it('does not reveal sticky navigation during Tab-induced scrolling', () => {
        const { container } = render(articleNavigation, stickyOptions);
        scrollTo(SCROLLED_DOWN_Y);
        fireEvent.keyDown(window, { key: 'Tab' });
        scrollTo(REVEAL_Y);

        expect(
          container.querySelector('[data-e2e="sticky-nav"]'),
        ).toHaveAttribute('data-sticky-visible', 'false');
      });

      it('keeps navigation hidden during focus-induced scrolling, including subsequent VoiceOver scrolls', () => {
        const { container } = render(
          <>
            {articleNavigation}
            <a href="/article-link">Article link</a>
          </>,
          stickyOptions,
        );
        const stickyNav = container.querySelector('[data-e2e="sticky-nav"]');
        scrollTo(SCROLLED_DOWN_Y);
        screen.getByRole('link', { name: 'Article link' }).focus();
        scrollTo(SCROLLED_DOWN_Y - 2);
        expect(stickyNav).toHaveAttribute('data-sticky-visible', 'false');
        scrollTo(SCROLLED_DOWN_Y);
        expect(stickyNav).toHaveAttribute('data-sticky-visible', 'false');
        scrollTo(SCROLLED_DOWN_Y - 2);
        expect(stickyNav).toHaveAttribute('data-sticky-visible', 'false');

        // Later scrolls, even ones far enough to reveal the bar, still aren't
        // deliberate.
        const farBelow = SCROLLED_DOWN_Y + 200;
        act(() => {
          jest.advanceTimersByTime(3000);
        });
        scrollTo(SCROLLED_DOWN_Y - STICKY_NAV_SHOW_SCROLL_DISTANCE_PX - 100);
        expect(stickyNav).toHaveAttribute('data-sticky-visible', 'false');
        scrollTo(farBelow);
        expect(stickyNav).toHaveAttribute('data-sticky-visible', 'false');

        act(() => {
          jest.advanceTimersByTime(3000);
        });
        scrollTo(farBelow - STICKY_NAV_SHOW_SCROLL_DISTANCE_PX);
        expect(stickyNav).toHaveAttribute('data-sticky-visible', 'false');
      });

      it('keeps visible navigation accessible during focus-induced scrolling', () => {
        const { container } = render(articleNavigation, stickyOptions);
        const stickyNav = container.querySelector('[data-e2e="sticky-nav"]');
        revealBar();
        scrollTo(HIDE_Y - 1);
        screen.getByRole('button', { name: 'menu' }).focus();

        scrollTo(SCROLLED_DOWN_Y);
        scrollTo(SCROLLED_DOWN_Y - 2);

        expect(stickyNav).toHaveAttribute('data-sticky-visible', 'true');
        expect(stickyNav).not.toHaveAttribute('inert');
        expect(stickyNav).not.toHaveAttribute('aria-hidden');

        act(() => {
          jest.advanceTimersByTime(3000);
        });
        scrollTo(SCROLLED_DOWN_Y + STICKY_NAV_HIDE_SCROLL_DISTANCE_PX);

        expect(stickyNav).toHaveAttribute('data-sticky-visible', 'true');
        expect(stickyNav).not.toHaveAttribute('inert');
        expect(stickyNav).not.toHaveAttribute('aria-hidden');
      });

      it.each(['wheel', 'touchmove', 'pointerdown'])(
        'reveals navigation on upward scrolling after deliberate %s input',
        eventType => {
          const { container } = render(
            <>
              {articleNavigation}
              <a href="/article-link">Article link</a>
            </>,
            stickyOptions,
          );
          scrollTo(SCROLLED_DOWN_Y);
          screen.getByRole('link', { name: 'Article link' }).focus();
          scrollTo(SCROLLED_DOWN_Y - 2);

          act(() => {
            jest.advanceTimersByTime(3000);
          });
          if (eventType === 'wheel') fireEvent.wheel(window, { deltaY: -80 });
          else if (eventType === 'touchmove') {
            fireEvent.touchStart(window, {
              touches: [{ clientX: 0, clientY: 0 }],
            });
            fireEvent.touchMove(window, {
              touches: [{ clientX: 0, clientY: 80 }],
            });
          } else fireEvent.pointerDown(window);
          scrollTo(REVEAL_Y - 2);

          expect(
            container.querySelector('[data-e2e="sticky-nav"]'),
          ).toHaveAttribute('data-sticky-visible', 'true');
        },
      );

      it.each(['wheel', 'touchmove', 'pointerdown'])(
        'hides navigation on downward scrolling after deliberate %s input while the menu button is focused',
        eventType => {
          const { container } = render(articleNavigation, stickyOptions);
          revealBar();
          screen.getByRole('button', { name: 'menu' }).focus();

          if (eventType === 'wheel') fireEvent.wheel(window, { deltaY: 80 });
          else if (eventType === 'touchmove') {
            fireEvent.touchStart(window, {
              touches: [{ clientX: 0, clientY: 100 }],
            });
            fireEvent.touchMove(window, {
              touches: [{ clientX: 0, clientY: 20 }],
            });
          } else fireEvent.pointerDown(window);
          scrollTo(HIDE_Y);

          expect(
            container.querySelector('[data-e2e="sticky-nav"]'),
          ).toHaveAttribute('data-sticky-visible', 'false');
        },
      );

      it('reveals sticky navigation when navigating backwards with Shift+Tab', () => {
        const { container } = render(
          <>
            {articleNavigation}
            <a href="/article-link">Article link</a>
          </>,
          stickyOptions,
        );
        scrollTo(SCROLLED_DOWN_Y);
        fireEvent.keyDown(window, { key: 'Tab', shiftKey: true });
        screen.getByRole('link', { name: 'Article link' }).focus();
        scrollTo(REVEAL_Y);

        expect(
          container.querySelector('[data-e2e="sticky-nav"]'),
        ).toHaveAttribute('data-sticky-visible', 'true');
      });

      it.each([
        { label: 'ArrowUp', key: 'ArrowUp' },
        { label: 'PageUp', key: 'PageUp' },
        { label: 'Home', key: 'Home' },
        { label: 'Command+ArrowUp', key: 'ArrowUp', metaKey: true },
        { label: 'Control+Home', key: 'Home', ctrlKey: true },
      ])(
        'reveals sticky navigation when $label scrolls upwards after focus navigation',
        event => {
          const { container } = render(
            <>
              {articleNavigation}
              <a href="/article-link">Article link</a>
            </>,
            stickyOptions,
          );
          scrollTo(SCROLLED_DOWN_Y);
          screen.getByRole('link', { name: 'Article link' }).focus();
          act(() => {
            jest.advanceTimersByTime(3000);
          });
          fireEvent.keyDown(window, event);
          scrollTo(REVEAL_Y);

          expect(
            container.querySelector('[data-e2e="sticky-nav"]'),
          ).toHaveAttribute('data-sticky-visible', 'true');
        },
      );

      it.each([
        { label: 'ArrowDown', key: 'ArrowDown' },
        { label: 'PageDown', key: 'PageDown' },
        { label: 'End', key: 'End' },
        { label: 'Command+ArrowDown', key: 'ArrowDown', metaKey: true },
        { label: 'Control+End', key: 'End', ctrlKey: true },
      ])(
        'hides visible navigation when $label deliberately scrolls down after focus navigation',
        event => {
          const { container } = render(articleNavigation, stickyOptions);
          revealBar();
          screen.getByRole('button', { name: 'menu' }).focus();
          act(() => {
            jest.advanceTimersByTime(3000);
          });

          fireEvent.keyDown(window, event);
          scrollTo(HIDE_Y);

          expect(
            container.querySelector('[data-e2e="sticky-nav"]'),
          ).toHaveAttribute('data-sticky-visible', 'false');
        },
      );

      it('reveals sticky navigation on deliberate upward wheel scrolling after pressing Tab', () => {
        const { container } = render(articleNavigation, stickyOptions);
        scrollTo(SCROLLED_DOWN_Y);
        fireEvent.keyDown(window, { key: 'Tab' });
        scrollTo(REVEAL_Y);

        expect(
          container.querySelector('[data-e2e="sticky-nav"]'),
        ).toHaveAttribute('data-sticky-visible', 'false');

        act(() => {
          jest.advanceTimersByTime(500);
        });
        fireEvent.wheel(window, { deltaY: -100 });
        scrollTo(REVEAL_Y - STICKY_NAV_SHOW_SCROLL_DISTANCE_PX);

        expect(
          container.querySelector('[data-e2e="sticky-nav"]'),
        ).toHaveAttribute('data-sticky-visible', 'true');
      });

      it('excludes hidden sticky navigation from the tab order', () => {
        const { container } = render(articleNavigation, stickyOptions);
        revealBar();
        scrollTo(HIDE_Y);
        fireEvent.keyDown(window, { key: 'Tab' });

        const stickyNav = container.querySelector('[data-e2e="sticky-nav"]');
        expect(stickyNav).toHaveAttribute('data-sticky-visible', 'false');
        expect(stickyNav).toHaveAttribute('inert');
        expect(stickyNav).toHaveAttribute('aria-hidden', 'true');
      });

      it('does not close the dropdown menu at the top of the page while tabbing through its links', () => {
        render(navigation, stickyOptions);
        const menuButton = screen.getByRole('button', { name: 'menu' });
        fireEvent.click(menuButton);
        fireEvent.keyDown(window, { key: 'Tab' });

        expect(menuButton).toHaveAttribute('aria-expanded', 'true');
      });

      describe('sticky navigation tab order', () => {
        // The dropdown's links are hidden from the accessibility tree while
        // closed (via CSS visibility), so `getByRole` can't see them until
        // it's open; a plain DOM query is used instead for closed-state
        // checks.
        const getDropdownLinks = (container: HTMLElement) =>
          container.querySelectorAll(`[data-testid="${dropdownTestId}"] a`);

        it.each(['closed', 'open'])(
          'keeps the menu button and navigation links out of the Tab order while the dropdown is %s',
          dropdownState => {
            render(
              <>
                <CanonicalNavigation
                  {...navigationProps}
                  stickyTopScrollableListItems={
                    <a href="/primary">Primary navigation link</a>
                  }
                  stickyBottomScrollableListItems={
                    <a href="/secondary">Secondary navigation link</a>
                  }
                />
                <main>
                  <p data-sticky-nav-anchor>Article body</p>
                </main>
              </>,
              stickyOptions,
            );
            revealBar();
            const menuButton = screen.getByRole('button', { name: 'menu' });
            if (dropdownState === 'open') fireEvent.click(menuButton);

            expect(menuButton).toHaveAttribute('tabindex', '-1');
            expect(
              screen.getByRole('link', { name: 'Primary navigation link' }),
            ).toHaveAttribute('tabindex', '-1');
            expect(
              screen.getByRole('link', { name: 'Secondary navigation link' }),
            ).toHaveAttribute('tabindex', '-1');
          },
        );

        it('excludes closed dropdown links from the tab order', () => {
          const { container } = render(articleNavigation, stickyOptions);
          revealBar();

          const [itemOne, itemTwo] = getDropdownLinks(container);
          expect(itemOne).toHaveAttribute('tabindex', '-1');
          expect(itemTwo).toHaveAttribute('tabindex', '-1');
        });

        // Browsers make overflow containers keyboard-focusable so they can be
        // scrolled with the arrow keys, so the rows take focus in their own
        // right even though they are neither a link nor a button.
        it('excludes both scrollable rows from the tab order', () => {
          const { container } = render(articleNavigation, stickyOptions);
          revealBar();

          expect(
            container.querySelector('[data-e2e="scrollable-nav"]'),
          ).toHaveAttribute('tabindex', '-1');
          expect(
            container.querySelector('[data-e2e="scrollable-nav-secondary"]'),
          ).toHaveAttribute('tabindex', '-1');
        });

        it('excludes both scrollable rows from the tab order while the dropdown is open', () => {
          const { container } = render(articleNavigation, stickyOptions);
          revealBar();
          fireEvent.click(screen.getByRole('button', { name: 'menu' }));

          expect(
            container.querySelector('[data-e2e="scrollable-nav"]'),
          ).toHaveAttribute('tabindex', '-1');
          expect(
            container.querySelector('[data-e2e="scrollable-nav-secondary"]'),
          ).toHaveAttribute('tabindex', '-1');
        });

        it('restores the scrollable rows to the tab order when navigation unpins', () => {
          const { container } = render(articleNavigation, stickyOptions);
          revealBar();
          scrollTo(HIDE_Y);
          act(() => {
            jest.advanceTimersByTime(400);
          });

          expect(
            container.querySelector('[data-e2e="scrollable-nav"]'),
          ).not.toHaveAttribute('tabindex');
          expect(
            container.querySelector('[data-e2e="scrollable-nav-secondary"]'),
          ).not.toHaveAttribute('tabindex');
        });

        // Clicking a button doesn't focus it in every browser, which would
        // otherwise leave the next Tab press starting from the top of the
        // page rather than carrying on into the dropdown.
        it('moves focus to the hamburger button when the dropdown menu is opened with the mouse', () => {
          render(articleNavigation, stickyOptions);
          revealBar();
          const menuButton = screen.getByRole('button', { name: 'menu' });
          fireEvent.click(menuButton);

          expect(document.activeElement).toBe(menuButton);
        });

        it('includes only the open dropdown links in the sticky navigation tab order', () => {
          render(articleNavigation, stickyOptions);
          revealBar();
          fireEvent.click(screen.getByRole('button', { name: 'menu' }));

          // Explicit tabindex="0" ensures dropdown links remain tabbable
          // regardless of Safari's keyboard navigation settings.
          expect(screen.getByRole('link', { name: 'Item 1' })).toHaveAttribute(
            'tabindex',
            '0',
          );
          expect(screen.getByRole('link', { name: 'Item 2' })).toHaveAttribute(
            'tabindex',
            '0',
          );
          expect(screen.getByRole('button', { name: 'menu' })).toHaveAttribute(
            'tabindex',
            '-1',
          );
        });

        it('removes dropdown links from the tab order when the menu closes', () => {
          const { container } = render(articleNavigation, stickyOptions);
          revealBar();
          const menuButton = screen.getByRole('button', { name: 'menu' });
          fireEvent.click(menuButton);
          fireEvent.click(menuButton);

          const [itemOne, itemTwo] = getDropdownLinks(container);
          expect(itemOne).toHaveAttribute('tabindex', '-1');
          expect(itemTwo).toHaveAttribute('tabindex', '-1');
        });

        it('pressing the Escape key closes the dropdown menu and returns focus to the hamburger button', () => {
          render(articleNavigation, stickyOptions);
          revealBar();
          const menuButton = screen.getByRole('button', { name: 'menu' });
          fireEvent.click(menuButton);
          const firstLink = screen.getByRole('link', { name: 'Item 1' });
          firstLink.focus();

          fireEvent.keyDown(document, { key: 'Escape' });

          expect(menuButton).toHaveAttribute('aria-expanded', 'false');
          expect(document.activeElement).toBe(menuButton);
          expect(firstLink).toHaveAttribute('tabindex', '-1');
        });
      });

      describe('page structure and screen reader landmarks', () => {
        it('keeps the related articles block separate from the sticky navigation bar', () => {
          const { container } = render(
            // @ts-expect-error partial data for testing purposes
            <CanonicalNavigation {...navigationProps} blocks={blocks} />,
            stickyOptions,
          );
          const topBar = screen.getByTestId('top-bar-onward-journeys');
          expect(topBar.closest('[data-e2e="sticky-nav"]')).toBeNull();
          expect(container).toContainElement(topBar);
        });

        it('does not create an additional navigation landmark for related articles', () => {
          render(
            // @ts-expect-error partial data for testing purposes
            <CanonicalNavigation {...navigationProps} blocks={blocks} />,
            stickyOptions,
          );

          expect(screen.getAllByRole('navigation')).toHaveLength(1);
        });
      });

      it('accounts for the sticky navigation height when scrolling focused elements into view', () => {
        render(articleNavigation, stickyOptions);
        revealBar();

        expect(document.documentElement.style.scrollPaddingTop).toBe('88px');

        scrollTo(HIDE_Y);
        expect(document.documentElement.style.scrollPaddingTop).toBe('');
      });

      it('scrolls obscured focused elements into view', () => {
        const scrollBy = jest.spyOn(window, 'scrollBy').mockImplementation();
        render(articleNavigation, stickyOptions);
        revealBar();

        const headline = screen.getByText('Article headline');
        jest.spyOn(headline, 'getBoundingClientRect').mockReturnValue({
          ...headline.getBoundingClientRect(),
          top: 20,
        });
        fireEvent.focusIn(headline);

        // The bar is 88px tall and the headline sits 20px from the top of the
        // viewport, so the page scrolls back up by the 68px it covers.
        expect(scrollBy).toHaveBeenCalledWith(0, -68);
      });

      it('does not adjust scrolling when focus moves within sticky navigation', () => {
        const scrollBy = jest.spyOn(window, 'scrollBy').mockImplementation();
        render(articleNavigation, stickyOptions);
        revealBar();

        fireEvent.focusIn(screen.getByRole('button', { name: 'menu' }));

        expect(scrollBy).not.toHaveBeenCalled();
      });

      it('does not adjust scrolling when the focused element is already unobscured', () => {
        const scrollBy = jest.spyOn(window, 'scrollBy').mockImplementation();
        render(articleNavigation, stickyOptions);
        revealBar();

        const headline = screen.getByText('Article headline');
        jest.spyOn(headline, 'getBoundingClientRect').mockReturnValue({
          ...headline.getBoundingClientRect(),
          top: 120,
        });
        fireEvent.focusIn(headline);

        expect(scrollBy).not.toHaveBeenCalled();
      });
    });

    describe('sticky navigation height', () => {
      const setBarHeight = (height: number) => {
        jest
          .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
          .mockReturnValue({
            x: 0,
            y: -288,
            top: -288,
            bottom: -200,
            left: 0,
            right: 320,
            width: 320,
            height,
            toJSON: () => ({}),
          });
      };

      it('re-measures the bar after window resizing settles', () => {
        render(articleNavigation, stickyOptions);
        revealBar();
        expect(document.documentElement.style.scrollPaddingTop).toBe('88px');

        setBarHeight(120);
        fireEvent.resize(window);
        act(() => {
          jest.advanceTimersByTime(149);
        });
        expect(document.documentElement.style.scrollPaddingTop).toBe('88px');

        act(() => {
          jest.advanceTimersByTime(21);
        });
        expect(document.documentElement.style.scrollPaddingTop).toBe('120px');
      });

      it('re-measures the bar when its dimensions change', () => {
        render(articleNavigation, stickyOptions);
        revealBar();

        setBarHeight(120);
        act(() => {
          document.dispatchEvent(new Event('triggerMockResizeObserver'));
          jest.advanceTimersByTime(20);
        });

        expect(document.documentElement.style.scrollPaddingTop).toBe('120px');
      });
    });

    describe('cleanup on unmount', () => {
      it('cancels pending work on unmount', () => {
        const cancelAnimationFrame = jest.spyOn(window, 'cancelAnimationFrame');
        const { unmount } = render(navigation, stickyOptions);
        fireEvent.scroll(window);
        unmount();

        expect(cancelAnimationFrame).toHaveBeenCalledTimes(1);
      });
    });
  });
});
