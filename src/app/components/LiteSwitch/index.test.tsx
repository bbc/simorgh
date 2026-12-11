import {
  AUDIO_PAGE,
  AV_EMBEDS,
  DOWNLOADS_PAGE,
  ERROR_PAGE,
  LIVE_TV_PAGE,
  MEDIA_ARTICLE_PAGE,
  MY_NEWS_PAGE,
  OFFLINE_PAGE,
  UGC_PAGE,
  UNKNOWN_PAGE,
} from '#app/routes/utils/pageTypes';
import { render, screen } from '../react-testing-library-with-providers';
import LiteSwitch from '.';

const canonicalLink = 'https://www.test.bbc.com/news/articles/c0g992jmmkko';

describe('LiteSwitch', () => {
  it('links to the lite version from the full site', () => {
    render(<LiteSwitch />);

    const link = screen.getByRole('link', { name: 'Text-only Site' });

    expect(link).toHaveAttribute('href', `${canonicalLink}.lite`);
    expect(link).not.toHaveAttribute('data-ignore-lite');
  });

  it('links to the full version from the lite site', () => {
    render(<LiteSwitch />, { isLite: true });

    const link = screen.getByRole('link', { name: 'Full Version' });

    expect(link).toHaveAttribute('href', canonicalLink);
    expect(link).toHaveAttribute('data-ignore-lite');
  });

  it('uses default labels when the service has lite-site translations but no switch translations', () => {
    render(<LiteSwitch />, { service: 'hindi', isLite: true });

    const link = screen.getByRole('link', { name: 'Full Version' });

    expect(link).toHaveAttribute('href', canonicalLink);
  });

  it.each([
    MEDIA_ARTICLE_PAGE,
    ERROR_PAGE,
    AV_EMBEDS,
    DOWNLOADS_PAGE,
    UGC_PAGE,
    LIVE_TV_PAGE,
    OFFLINE_PAGE,
    UNKNOWN_PAGE,
    MY_NEWS_PAGE,
    AUDIO_PAGE,
  ])('does not render a link on the %s page', pageType => {
    const { container } = render(<LiteSwitch />, { pageType });

    expect(container).toBeEmptyDOMElement();
  });
});
