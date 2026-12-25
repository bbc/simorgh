import {
  render,
  screen,
  fireEvent,
} from '#app/components/react-testing-library-with-providers';
import { matchers } from '@emotion/jest';
import * as clickTrackerHook from '#app/hooks/useClickTrackerHandler';
import { GREY_2, GREY_5 } from '#app/components/ThemeProvider/palette';
import { GROUP_3_MIN_WIDTH } from '#app/components/ThemeProvider/mediaQueries';
import { ARTICLE_PAGE, MEDIA_ARTICLE_PAGE } from '#app/routes/utils/pageTypes';
import ScrollableTabs from '.';

jest.mock('#app/hooks/useClickTrackerHandler', () => ({
  __esModule: true,
  ...jest.requireActual('#app/hooks/useClickTrackerHandler'),
}));

expect.extend(matchers);

const mockTabs = [
  { id: 'tab-1', label: 'Comportamento' },
  { id: 'tab-2', label: 'Mídia social' },
  { id: 'tab-3', label: 'Psicologia' },
];

describe('ScrollableTabs', () => {
  it('should render all tabs', () => {
    render(
      <ScrollableTabs
        tabs={mockTabs}
        activeTabId="tab-1"
        onTabChange={jest.fn()}
        labelledBy="heading-id"
      />,
    );

    expect(
      screen.getByRole('tab', { name: 'Comportamento' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('tab', { name: 'Mídia social' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Psicologia' })).toBeInTheDocument();
  });

  it('should mark the active tab with aria-selected true', () => {
    render(
      <ScrollableTabs
        tabs={mockTabs}
        activeTabId="tab-2"
        onTabChange={jest.fn()}
        labelledBy="heading-id"
      />,
    );

    expect(screen.getByRole('tab', { name: 'Mídia social' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(screen.getByRole('tab', { name: 'Comportamento' })).toHaveAttribute(
      'aria-selected',
      'false',
    );
    expect(screen.getByRole('tab', { name: 'Psicologia' })).toHaveAttribute(
      'aria-selected',
      'false',
    );
  });

  it('should call onTabChange when a tab is clicked', () => {
    const onTabChange = jest.fn();

    render(
      <ScrollableTabs
        tabs={mockTabs}
        activeTabId="tab-1"
        onTabChange={onTabChange}
        labelledBy="heading-id"
      />,
    );

    fireEvent.click(screen.getByRole('tab', { name: 'Mídia social' }));
    expect(onTabChange).toHaveBeenCalledWith('tab-2');
  });

  it('should call clickTrackerHandler onClick when a tab is clicked', () => {
    const mockClickHandler = jest.fn();
    jest
      .spyOn(clickTrackerHook, 'default')
      .mockReturnValue({ onClick: mockClickHandler });

    render(
      <ScrollableTabs
        tabs={mockTabs}
        activeTabId="tab-1"
        onTabChange={jest.fn()}
        labelledBy="heading-id"
      />,
    );

    fireEvent.click(screen.getByRole('tab', { name: 'Mídia social' }));
    expect(mockClickHandler).toHaveBeenCalledTimes(1);
  });

  it('should call clickTrackerHandler onClick when the previous button is clicked', () => {
    const mockClickHandler = jest.fn();
    jest
      .spyOn(clickTrackerHook, 'default')
      .mockReturnValue({ onClick: mockClickHandler });

    render(
      <ScrollableTabs
        tabs={mockTabs}
        activeTabId="tab-1"
        onTabChange={jest.fn()}
        labelledBy="heading-id"
      />,
    );

    const tabList = screen.getByRole('tablist');
    Object.defineProperties(tabList, {
      clientWidth: { value: 300 },
      scrollWidth: { value: 900 },
    });
    tabList.scrollBy = jest.fn();
    tabList.scrollLeft = 200;
    fireEvent.scroll(tabList);

    fireEvent.click(screen.getByTestId('scroll-previous'));
    expect(mockClickHandler).toHaveBeenCalledTimes(1);
  });

  it('should call clickTrackerHandler onClick when the next button is clicked', () => {
    const mockClickHandler = jest.fn();
    jest
      .spyOn(clickTrackerHook, 'default')
      .mockReturnValue({ onClick: mockClickHandler });

    render(
      <ScrollableTabs
        tabs={mockTabs}
        activeTabId="tab-1"
        onTabChange={jest.fn()}
        labelledBy="heading-id"
      />,
    );

    const tabList = screen.getByRole('tablist');
    Object.defineProperties(tabList, {
      clientWidth: { value: 300 },
      scrollWidth: { value: 900 },
    });
    tabList.scrollBy = jest.fn();
    tabList.scrollLeft = 200;
    fireEvent.scroll(tabList);

    fireEvent.click(screen.getByTestId('scroll-next'));
    expect(mockClickHandler).toHaveBeenCalledTimes(1);
  });

  it('should render a tablist with the correct aria-labelledby', () => {
    render(
      <ScrollableTabs
        tabs={mockTabs}
        activeTabId="tab-1"
        onTabChange={jest.fn()}
        labelledBy="my-heading"
      />,
    );

    expect(screen.getByRole('tablist')).toHaveAttribute(
      'aria-labelledby',
      'my-heading',
    );
  });

  it('should render scroll buttons', () => {
    render(
      <ScrollableTabs
        tabs={mockTabs}
        activeTabId="tab-1"
        onTabChange={jest.fn()}
        labelledBy="heading-id"
      />,
    );

    expect(screen.getByTestId('scroll-previous')).toBeInTheDocument();
    expect(screen.getByTestId('scroll-next')).toBeInTheDocument();
  });

  it.each(['portuguese', 'arabic'] as const)(
    'should disable scroll arrows within a pixel of either end for %s',
    service => {
      render(
        <ScrollableTabs
          tabs={mockTabs}
          activeTabId="tab-1"
          onTabChange={jest.fn()}
          labelledBy="heading-id"
        />,
        { service },
      );

      const tabList = screen.getByRole('tablist');
      const previousButton = screen.getByTestId('scroll-previous');
      const nextButton = screen.getByTestId('scroll-next');
      const direction = service === 'arabic' ? -1 : 1;

      Object.defineProperties(tabList, {
        clientWidth: { value: 300 },
        scrollWidth: { value: 900 },
      });

      const scrollTo = (position: number) => {
        tabList.scrollLeft = position * direction;
        fireEvent.scroll(tabList);
      };

      scrollTo(200);
      expect(previousButton).toBeEnabled();
      expect(nextButton).toBeEnabled();

      [1, 0.5, 0].forEach(position => {
        scrollTo(position);
        expect(previousButton).toBeDisabled();
        expect(nextButton).toBeEnabled();
      });

      scrollTo(1.5);
      expect(previousButton).toBeEnabled();

      [599, 599.5, 600].forEach(position => {
        scrollTo(position);
        expect(previousButton).toBeEnabled();
        expect(nextButton).toBeDisabled();
      });

      scrollTo(598.5);
      expect(nextButton).toBeEnabled();
    },
  );

  it('should only render the divider from 600px and above', () => {
    const { container } = render(
      <ScrollableTabs
        tabs={mockTabs}
        activeTabId="tab-1"
        onTabChange={jest.fn()}
        labelledBy="heading-id"
      />,
    );

    const wrapper = container.firstChild;

    expect(wrapper).not.toHaveStyleRule('border-bottom', expect.anything());
    expect(wrapper).toHaveStyleRule(
      'border-bottom',
      `0.0625rem solid ${GREY_5}`,
      {
        media: GROUP_3_MIN_WIDTH.replace('@media ', ''),
      },
    );
  });

  it('should render scroll buttons in dark ui colours', () => {
    render(
      <ScrollableTabs
        tabs={mockTabs}
        activeTabId="tab-1"
        onTabChange={jest.fn()}
        labelledBy="heading-id"
      />,
      { pageType: MEDIA_ARTICLE_PAGE, service: 'portuguese' },
    );

    const scrollPreviousButton = screen.getByTestId('scroll-previous');
    const scrollNextButton = screen.getByTestId('scroll-next');

    expect(scrollPreviousButton).toHaveStyle({ color: GREY_2 });
    expect(scrollNextButton).toHaveStyle({ color: GREY_2 });
    expect(scrollPreviousButton).toHaveStyleRule('fill', 'currentcolor', {
      target: 'svg',
    });
    expect(scrollNextButton).toHaveStyleRule('fill', 'currentcolor', {
      target: 'svg',
    });
  });

  it('should keep disabled arrows distinct from the article background when the device prefers dark mode', () => {
    render(
      <ScrollableTabs
        tabs={mockTabs}
        activeTabId="tab-1"
        onTabChange={jest.fn()}
        labelledBy="heading-id"
      />,
      { pageType: ARTICLE_PAGE, service: 'portuguese' },
    );

    ['scroll-previous', 'scroll-next'].forEach(testId => {
      const button = screen.getByTestId(testId);

      expect(button).toBeDisabled();
      expect(button).toHaveStyleRule('color', GREY_5, {
        target: ':disabled',
      });
      expect(button).not.toHaveStyleRule('color', GREY_2, {
        target: ':disabled',
        media: '(prefers-color-scheme: dark)',
      });
    });
  });
});
