import type { MouseEvent } from 'react';
import {
  render,
  screen,
  fireEvent,
} from '../react-testing-library-with-providers';
import UrlLinkBlock from '.';

const mockTrackLiveLink = jest.fn();

jest.mock('#app/components/LivePagePromoExperiment/useLiveLinkTracker', () => ({
  __esModule: true,
  default: () => mockTrackLiveLink,
}));

const fragmentBlock = (text: string, attributes: string[] = []) => ({
  id: '91238901',
  type: 'fragment',
  model: { text, attributes },
});

const liveLocator = 'https://www.bbc.com/news/live/c0000000000o';

describe('UrlLinkBlock', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockTrackLiveLink.mockReturnValue(null);
  });

  it('renders fragment blocks as the link text with a relative BBC href', () => {
    render(
      <UrlLinkBlock
        locator="https://www.bbc.com/news"
        blocks={[fragmentBlock('Bold link text', ['bold'])]}
      />,
    );

    const link = screen.getByRole('link', { name: 'Bold link text' });
    expect(link).toHaveAttribute('href', '/news');
    expect(link).not.toHaveAttribute('aria-label');
    expect(link.querySelector('b')).toHaveTextContent('Bold link text');
  });

  it('keeps the full href for non-BBC links', () => {
    render(
      <UrlLinkBlock
        locator="https://www.example.com/"
        blocks={[fragmentBlock('This is a link')]}
        isExternal
      />,
    );

    expect(screen.getByRole('link')).toHaveAttribute(
      'href',
      'https://www.example.com/',
    );
  });

  it.each`
    service      | text                | label
    ${'news'}    | ${'This is a link'} | ${'This is a link, external'}
    ${'persian'} | ${'این لینک هست'}   | ${'این لینک هست، خارجی'}
  `(
    'labels external links for screen readers in $service',
    ({ service, text, label }) => {
      render(
        <UrlLinkBlock
          locator="https://www.example.com/"
          blocks={[fragmentBlock(text)]}
          isExternal
        />,
        { service },
      );

      expect(screen.getByRole('link')).toHaveAttribute('aria-label', label);
    },
  );

  describe('onClick', () => {
    it('calls the consumer onClick before live-link tracking', () => {
      const calls: string[] = [];
      const onClick = jest.fn<void, [MouseEvent<HTMLElement>]>(() => {
        calls.push('onClick');
      });
      mockTrackLiveLink.mockImplementation(() => {
        calls.push('track');
        return null;
      });

      render(
        <UrlLinkBlock
          locator={liveLocator}
          blocks={[fragmentBlock('This is a link')]}
          onClick={onClick}
        />,
      );
      fireEvent.click(screen.getByText('This is a link'), { button: 0 });

      expect(onClick).toHaveBeenCalledTimes(1);
      expect(calls).toEqual(['onClick', 'track']);
      expect(mockTrackLiveLink).toHaveBeenCalledWith(
        'http://localhost/news/live/c0000000000o',
        onClick.mock.calls[0][0],
      );
    });

    it('skips live-link tracking when the consumer prevents default', () => {
      render(
        <UrlLinkBlock
          locator={liveLocator}
          blocks={[fragmentBlock('This is a link')]}
          onClick={event => event.preventDefault()}
        />,
      );
      fireEvent.click(screen.getByText('This is a link'), { button: 0 });

      expect(mockTrackLiveLink).not.toHaveBeenCalled();
    });

    it('skips live-link tracking for invalid clicks', () => {
      render(
        <UrlLinkBlock
          locator={liveLocator}
          blocks={[fragmentBlock('This is a link')]}
        />,
      );
      fireEvent.click(screen.getByText('This is a link'), {
        button: 0,
        altKey: true,
      });

      expect(mockTrackLiveLink).not.toHaveBeenCalled();
    });

    it('follows the link natively when the click is not tracked', () => {
      render(
        <UrlLinkBlock
          locator={liveLocator}
          blocks={[fragmentBlock('This is a link')]}
        />,
      );
      const notPrevented = fireEvent.click(screen.getByText('This is a link'), {
        button: 0,
      });

      expect(mockTrackLiveLink).toHaveBeenCalledTimes(1);
      expect(notPrevented).toBe(true);
    });

    it('lets modified tracked clicks open natively without closing Optimizely', () => {
      const close = jest.fn();
      mockTrackLiveLink.mockReturnValue({ close });

      render(
        <UrlLinkBlock
          locator={liveLocator}
          blocks={[fragmentBlock('This is a link')]}
        />,
      );
      const notPrevented = fireEvent.click(screen.getByText('This is a link'), {
        button: 1,
      });

      expect(mockTrackLiveLink).toHaveBeenCalledTimes(1);
      expect(notPrevented).toBe(true);
      expect(close).not.toHaveBeenCalled();
    });
  });
});
