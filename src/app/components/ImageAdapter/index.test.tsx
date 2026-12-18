import { readFileSync } from 'fs';
import { join } from 'path';
import { fireEvent, waitFor } from '@testing-library/react';
import { HeadManagerContext } from 'next/dist/shared/lib/head-manager-context.shared-runtime';
import BASE64_PLACEHOLDER_IMAGE from '#app/components/Image/base64Placeholder';
import { render } from '../react-testing-library-with-providers';
import ImageAdapter, { type ImageAdapterProps } from '.';

// Production BFF shape: content summaries return WebP iChef templates.
const TEMPLATE =
  'https://ichef.bbci.co.uk/ace/ws/{width}/cpsprodpb/cc66/live/5b34d420-b382-11e9-b6fd-e3056fffd1f1.jpg.webp';
const OTHER_TEMPLATE = TEMPLATE.replace('cc66', 'dd77');
const FALLBACK_TEMPLATE = TEMPLATE.replace(/\.webp$/, '');
const ICHEF_SRCSET_URL_PATTERN = String.raw`https:\/\/ichef\.bbci\.co\.uk\/ace\/ws\/\d+\/cpsprodpb\/.+\.jpg`;
const WEBP_CANDIDATE_PATTERN = new RegExp(
  `^${ICHEF_SRCSET_URL_PATTERN}\\.webp \\d+w$`,
);
const FALLBACK_CANDIDATE_PATTERN = new RegExp(
  `^${ICHEF_SRCSET_URL_PATTERN} \\d+w$`,
);

const defaultProps: ImageAdapterProps = {
  src: TEMPLATE,
  alt: 'Example alt text',
  width: 800,
  height: 450,
  sizes: '(min-width: 63rem) 232px, (min-width: 37.5rem) 50vw, 33vw',
};

const renderAdapter = (
  props: Partial<ImageAdapterProps> = {},
  options: { isAmp?: boolean; isLite?: boolean } = {},
) => {
  const headManager = {
    mountedInstances: new Set(),
    updateHead: jest.fn(),
  };
  const result = render(
    <HeadManagerContext.Provider value={headManager}>
      <ImageAdapter {...defaultProps} {...props} />
    </HeadManagerContext.Provider>,
    options,
  );

  return { ...result, headManager };
};

const getPreload = (headManager: { updateHead: jest.Mock }) =>
  headManager.updateHead.mock.calls
    .flatMap(([head]) => head)
    .find(
      element => element.type === 'link' && element.props.rel === 'preload',
    );

describe('ImageAdapter', () => {
  it('renders a WebP source with a fallback image when the template is WebP', () => {
    const { container } = renderAdapter();

    const source = container.querySelector('picture > source');
    const img = container.querySelector('picture > img');

    expect(source).toHaveAttribute('type', 'image/webp');
    expect(source).toHaveAttribute('sizes', defaultProps.sizes);
    expect(img).toHaveAttribute('alt', defaultProps.alt);
    expect(img).toHaveAttribute('sizes', defaultProps.sizes);
    expect(img).toHaveAttribute('width', '800');
    expect(img).toHaveAttribute('height', '450');

    const webpCandidates = source?.getAttribute('srcset')?.split(', ') ?? [];
    const fallbackCandidates = img?.getAttribute('srcset')?.split(', ') ?? [];

    expect(webpCandidates.length).toBeGreaterThan(0);
    expect(webpCandidates.length).toBe(fallbackCandidates.length);
    [
      [webpCandidates, WEBP_CANDIDATE_PATTERN] as const,
      [fallbackCandidates, FALLBACK_CANDIDATE_PATTERN] as const,
    ].forEach(([candidates, pattern]) => {
      candidates.forEach(candidate => expect(candidate).toMatch(pattern));
    });
  });

  it('does not add a WebP source when the template is not WebP', () => {
    const { container } = renderAdapter({ src: FALLBACK_TEMPLATE });

    expect(container.querySelector('picture')).toBeNull();
    expect(container.innerHTML).not.toContain('.webp');
    expect(container.querySelector('img')?.getAttribute('srcset')).toContain(
      '.jpg ',
    );
  });

  it('uses the 240px original-format image as src for browsers without srcset support', () => {
    const { container } = renderAdapter();

    expect(container.querySelector('img')).toHaveAttribute(
      'src',
      FALLBACK_TEMPLATE.replace('{width}', '240'),
    );
  });

  it('does not use the Next.js optimisation endpoint', () => {
    const { container } = renderAdapter();

    expect(container.innerHTML).not.toContain('/_next/image');
  });

  it('reserves space using the width and height ratio', () => {
    const { container } = renderAdapter({ width: 4, height: 3 });

    expect(container.firstElementChild).toHaveStyle({ paddingBottom: '75%' });
    expect(container.querySelector('img')).toHaveStyle({
      aspectRatio: '4 / 3',
    });
  });

  it('loads eagerly by default, as the existing Image does', () => {
    const { container } = renderAdapter();

    const img = container.querySelector('img');
    expect(img).toHaveAttribute('loading', 'eager');
    expect(img).not.toHaveAttribute('fetchpriority');
  });

  it('lazy loads when loading is lazy', () => {
    const { container } = renderAdapter({ loading: 'lazy' });

    expect(container.querySelector('img')).toHaveAttribute('loading', 'lazy');
  });

  it('loads eagerly without high fetch priority when loading is eager', () => {
    const { container } = renderAdapter({ loading: 'eager' });

    const img = container.querySelector('img');
    expect(img).toHaveAttribute('loading', 'eager');
    expect(img).not.toHaveAttribute('fetchpriority');
  });

  it('preloads the responsive WebP source when loading is priority', async () => {
    const { container, headManager } = renderAdapter({ loading: 'priority' });

    const img = container.querySelector('img');
    expect(img).toHaveAttribute('loading', 'eager');
    expect(img).toHaveAttribute('fetchpriority', 'high');

    await waitFor(() => {
      const preload = getPreload(headManager);
      expect(preload?.props).toMatchObject({
        rel: 'preload',
        as: 'image',
        type: 'image/webp',
        imageSizes: defaultProps.sizes,
        fetchPriority: 'high',
        imageSrcSet: expect.stringContaining('.webp '),
      });
      expect(preload?.props).not.toHaveProperty('href');
    });
  });

  it('preloads the fallback source when it is not WebP', async () => {
    const { headManager } = renderAdapter({
      src: FALLBACK_TEMPLATE,
      loading: 'priority',
    });

    await waitFor(() => {
      const preload = getPreload(headManager);
      expect(preload?.props).toMatchObject({
        rel: 'preload',
        as: 'image',
        imageSizes: defaultProps.sizes,
        fetchPriority: 'high',
        imageSrcSet: expect.stringContaining('.jpg '),
      });
      expect(preload?.props).not.toHaveProperty('href');
      expect(preload?.props).not.toHaveProperty('type');
    });
  });

  it('shows the placeholder until the image loads', async () => {
    const { container } = renderAdapter();
    const wrapper = container.firstElementChild;

    expect(wrapper).toHaveClass('placeholder');
    fireEvent.load(container.querySelector('img') as HTMLImageElement);
    await waitFor(() => expect(wrapper).not.toHaveClass('placeholder'));
  });

  it('shows the placeholder again when the source changes after loading', async () => {
    const { container, rerender } = renderAdapter();
    fireEvent.load(container.querySelector('img') as HTMLImageElement);
    await waitFor(() =>
      expect(container.firstElementChild).not.toHaveClass('placeholder'),
    );

    rerender(<ImageAdapter {...defaultProps} src={OTHER_TEMPLATE} />);

    expect(container.firstElementChild).toHaveClass('placeholder');
  });

  it('shows alt text if the image fails to load, as the existing Image does', async () => {
    const { container } = renderAdapter();
    const img = container.querySelector('img') as HTMLImageElement;
    expect(img.style.color).toBe('transparent');

    fireEvent.error(img);

    await waitFor(() => expect(img.style.color).not.toBe('transparent'));
  });

  it('uses the dark placeholder when requested', () => {
    const { container } = renderAdapter({ placeholder: 'dark' });

    expect(container.firstElementChild).toHaveClass(
      'placeholder',
      'darkPlaceholder',
    );
  });

  it('does not show a placeholder when placeholder is none', () => {
    const { container } = renderAdapter({ placeholder: 'none' });

    expect(container.firstElementChild).not.toHaveClass('placeholder');
  });

  it.each([
    ['missing', undefined],
    ['unsupported', 'https://example.com/{width}/image.jpg'],
  ])(
    'renders only the placeholder when the source is %s',
    (_, src?: string) => {
      const { container } = renderAdapter({ src, placeholder: 'none' });

      expect(container.querySelector('img')).toBeNull();
      expect(container.firstElementChild).toHaveClass('placeholder');
    },
  );

  it('keeps the placeholder image in the stylesheet, not inline', () => {
    const { container } = renderAdapter();
    const stylesheet = readFileSync(
      join(__dirname, 'index.module.scss'),
      'utf8',
    );

    expect(stylesheet).toContain(`url('${BASE64_PLACEHOLDER_IMAGE}')`);
    expect(container.innerHTML).not.toContain('data:image');
  });

  it('applies the consumer class name', () => {
    const { container } = renderAdapter({ className: 'consumer' });

    expect(container.firstElementChild).toHaveClass('wrapper', 'consumer');
  });

  it.each([
    ['AMP', { isAmp: true }],
    ['Lite', { isLite: true }],
  ])('renders nothing on %s', (_, options) => {
    const { container } = renderAdapter({}, options);

    expect(container).toBeEmptyDOMElement();
  });
});
