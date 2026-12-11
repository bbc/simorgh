import {
  render,
  screen,
} from '#app/components/react-testing-library-with-providers';
import OnDemandImage from '.';

const imageUrl = 'ichef.bbci.co.uk/images/ic/$recipe/p063j1dv.jpg';

describe('OnDemandImage', () => {
  it.each([undefined, null])(
    'uses the service alt text when alt is %s',
    alt => {
      render(<OnDemandImage imageUrl={imageUrl} alt={alt} />, {
        service: 'pashto',
      });

      expect(screen.getByRole('img')).toHaveAttribute('alt', 'BBC News پښتو');
    },
  );

  it('uses the service alt text for malformed non-string data', () => {
    render(
      // @ts-expect-error BFF data can be malformed at runtime
      <OnDemandImage imageUrl={imageUrl} alt={123} />,
      { service: 'pashto' },
    );

    expect(screen.getByRole('img')).toHaveAttribute('alt', 'BBC News پښتو');
  });

  it.each(['Episode artwork', ''])(
    'preserves an explicit string alt, including empty: %s',
    alt => {
      render(<OnDemandImage imageUrl={imageUrl} alt={alt} />);

      expect(screen.getByAltText(alt)).toHaveAttribute('alt', alt);
    },
  );

  it.each([
    [
      imageUrl,
      'https://ichef.bbci.co.uk/images/ic/256x256/p063j1dv.jpg.webp',
      'https://ichef.bbci.co.uk/images/ic/128x128/p063j1dv.jpg.webp 128w,https://ichef.bbci.co.uk/images/ic/256x256/p063j1dv.jpg.webp 256w,https://ichef.bbci.co.uk/images/ic/480x480/p063j1dv.jpg.webp 480w',
    ],
    [
      'ichef.bbci.co.uk/images/ic/$recipe/p063j1dv.webp',
      'https://ichef.bbci.co.uk/images/ic/256x256/p063j1dv.webp',
      'https://ichef.bbci.co.uk/images/ic/128x128/p063j1dv.webp 128w,https://ichef.bbci.co.uk/images/ic/256x256/p063j1dv.webp 256w,https://ichef.bbci.co.uk/images/ic/480x480/p063j1dv.webp 480w',
    ],
  ])('renders square WebP sources for %s', (url, src, srcSet) => {
    render(<OnDemandImage imageUrl={url} />);

    const image = screen.getByRole('img');
    expect(image).toHaveAttribute('src', src);
    expect(image).toHaveAttribute('srcset', srcSet);
    expect(image).toHaveAttribute('sizes', '(min-width: 1008px) 228px, 30vw');
    expect(image).toHaveAttribute('width', '256');
    expect(image).toHaveAttribute('height', '256');
    expect(image).toHaveAttribute('loading', 'eager');
    expect(image.style.aspectRatio).toBe('1 / 1');
  });

  it('adds the large source only when the podcast episode flag is set', () => {
    const { rerender } = render(<OnDemandImage imageUrl={imageUrl} />);

    expect(screen.getByRole('img').getAttribute('srcset')).not.toContain(
      '1200w',
    );

    rerender(<OnDemandImage imageUrl={imageUrl} isPodcastEpisodePage />);

    expect(screen.getByRole('img')).toHaveAttribute(
      'srcset',
      'https://ichef.bbci.co.uk/images/ic/128x128/p063j1dv.jpg.webp 128w,https://ichef.bbci.co.uk/images/ic/256x256/p063j1dv.jpg.webp 256w,https://ichef.bbci.co.uk/images/ic/480x480/p063j1dv.jpg.webp 480w,https://ichef.bbci.co.uk/images/ic/1200x1200/p063j1dv.jpg.webp 1200w',
    );
  });

  it('forwards the consumer class and service direction to the container', () => {
    const { container } = render(
      <OnDemandImage imageUrl={imageUrl} className="consumerImage" />,
      { service: 'arabic' },
    );

    const wrapper = container.querySelector('[data-e2e="on-demand-image"]');
    expect(wrapper).toHaveClass('imageContainer', 'consumerImage');
    expect(wrapper).toHaveAttribute('dir', 'rtl');
  });

  it('retains responsive AMP image rendering', () => {
    const { container } = render(<OnDemandImage imageUrl={imageUrl} />, {
      service: 'afaanoromoo',
      isAmp: true,
    });

    const image = container.querySelector('amp-img');
    expect(image).toHaveAttribute(
      'src',
      'https://ichef.bbci.co.uk/images/ic/256x256/p063j1dv.jpg.webp',
    );
    expect(image).toHaveAttribute('alt', 'BBC News Afaan Oromoo');
    expect(image).toHaveAttribute('layout', 'responsive');
  });

  it('omits the whole image container on Lite', () => {
    const { container } = render(<OnDemandImage imageUrl={imageUrl} />, {
      isLite: true,
    });

    expect(container).toBeEmptyDOMElement();
  });
});
