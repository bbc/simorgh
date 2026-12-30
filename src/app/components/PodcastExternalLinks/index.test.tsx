import {
  fireEvent,
  render,
  screen,
  within,
} from '#app/components/react-testing-library-with-providers';
import useViewTracker from '#app/hooks/useViewTracker';
import useClickTrackerHandler from '#app/hooks/useClickTrackerHandler';
import PodcastExternalLinks from '.';

jest.mock('#app/hooks/useViewTracker');
jest.mock('#app/hooks/useClickTrackerHandler');

const links = [
  {
    linkUrl: 'https://example.com/apple',
    linkText: 'Apple',
    linkType: 'apple',
  },
  {
    linkUrl: 'https://example.com/download',
    linkText: 'Download',
    linkType: 'download',
  },
];

const trackingData = {
  componentName: 'third-party',
  campaignID: 'player-episode-podcast',
};

describe('PodcastExternalLinks', () => {
  it('renders nothing without links', () => {
    const { container } = render(<PodcastExternalLinks links={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('renders translated multiple links without mutating the input', () => {
    const frozenLinks = links.map(link => Object.freeze({ ...link }));
    Object.freeze(frozenLinks);
    render(
      <PodcastExternalLinks links={frozenLinks} brandTitle="A brand podcast" />,
      { service: 'russian' },
    );

    const aside = screen.getByRole('complementary', {
      name: 'Этот подкаст доступен на',
    });
    const list = within(aside).getByRole('list');
    expect(within(list).getAllByRole('listitem')).toHaveLength(2);
    const apple = within(list).getByRole('link', {
      name: 'Apple , A brand podcast, внешняя',
    });
    const download = within(list).getByRole('link', {
      name: 'Загрузить эпизод , A brand podcast, внешняя',
    });
    expect(apple).toHaveAttribute('href', 'https://example.com/apple');
    expect(apple).not.toHaveAttribute('target');
    expect(apple).not.toHaveAttribute('rel');
    expect(within(apple).getByText('Apple')).toHaveAttribute('lang', 'en-GB');
    expect(within(download).getByText('Загрузить эпизод')).toHaveAttribute(
      'lang',
      'ru',
    );
    expect(download).toHaveAttribute(
      'aria-labelledby',
      download.firstElementChild?.id,
    );
    expect(download.firstElementChild).toHaveAttribute('role', 'text');
    expect(frozenLinks[1].linkText).toBe('Download');
  });

  it('translates a single download and preserves its aria label', () => {
    render(
      <PodcastExternalLinks links={[links[1]]} brandTitle="A brand podcast" />,
      { service: 'russian' },
    );

    expect(screen.queryByRole('list')).not.toBeInTheDocument();
    expect(screen.getByRole('link')).toHaveAttribute(
      'aria-label',
      'Загрузить эпизод, A brand podcast , внешняя',
    );
    expect(screen.getByText(', A brand podcast')).toBeInTheDocument();
    expect(links[1].linkText).toBe('Download');
  });

  it('uses the default heading and does not translate an earlier download', () => {
    render(<PodcastExternalLinks links={[links[1], links[0]]} />, {
      service: 'afrique',
    });
    expect(
      screen.getByRole('complementary', {
        name: 'This podcast is also available on',
      }),
    ).toBeInTheDocument();
    expect(screen.getByText('Download')).toHaveAttribute('lang', 'en-GB');
  });

  it('preserves RTL direction and passes tracking attributes and click events', () => {
    const onClick = jest.fn();
    jest.mocked(useClickTrackerHandler).mockReturnValue({ onClick });
    jest.mocked(useViewTracker).mockReturnValue({
      'data-bbc-view': 'tracked',
    });

    render(<PodcastExternalLinks links={links} brandTitle="Podcast" />, {
      service: 'arabic',
    });
    const aside = screen.getByRole('complementary');
    const apple = within(aside).getAllByRole('link')[0];
    expect(aside).toHaveAttribute('data-bbc-view', 'tracked');
    expect(apple).toHaveAttribute('dir', 'rtl');
    expect(apple.closest('li')).toHaveAttribute('dir', 'rtl');
    fireEvent.click(apple);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(useViewTracker).toHaveBeenCalledWith(trackingData);
    expect(useClickTrackerHandler).toHaveBeenCalledWith(trackingData);
  });
});
