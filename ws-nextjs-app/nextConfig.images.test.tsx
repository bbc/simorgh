import { render } from '@testing-library/react';

import ImageAdapter from '#app/components/ImageAdapter';
import { IMAGE_RESOLUTIONS } from '#app/legacy/components/Promo/image';

// Runs in the Next.js app Jest project, which applies the real `images` config from next.config.js.
const PROMO_SIZES = '(min-width: 63rem) 232px, (min-width: 37.5rem) 50vw, 33vw';
const TEMPLATE =
  'https://ichef.bbci.co.uk/ace/ws/{width}/cpsprodpb/17CDB/production/_123699479_indigena.jpg.webp';
const FALLBACK_TEMPLATE = TEMPLATE.replace(/\.webp$/, '');

const toSrcSet = (template: string) =>
  IMAGE_RESOLUTIONS.map(
    width => `${template.replace('{width}', String(width))} ${width}w`,
  ).join(', ');

describe('next.config.js images', () => {
  it('renders ImageAdapter with the promo iChef widths for WebP and fallback candidates', () => {
    const { container } = render(
      <ImageAdapter
        src={TEMPLATE}
        alt="Promo image"
        width={800}
        height={450}
        sizes={PROMO_SIZES}
      />,
    );

    expect(
      container.querySelector('source[type="image/webp"]'),
    ).toHaveAttribute('srcset', toSrcSet(TEMPLATE));
    expect(container.querySelector('img')).toHaveAttribute(
      'srcset',
      toSrcSet(FALLBACK_TEMPLATE),
    );
  });
});
