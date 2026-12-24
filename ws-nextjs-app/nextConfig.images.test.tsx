import { render } from '@testing-library/react';
import { ToggleContextProvider } from '#contexts/ToggleContext';
import PromoImage, {
  IMAGE_RESOLUTIONS,
} from '#app/legacy/components/Promo/image';

// Runs in the Next.js app Jest project, which applies the real `images` config from next.config.js.
const TEMPLATE =
  'https://ichef.bbci.co.uk/ace/ws/{width}/cpsprodpb/17CDB/production/_123699479_indigena.jpg.webp';
const FALLBACK_TEMPLATE = TEMPLATE.replace(/\.webp$/, '');
const toggles = { nextJsImageAdapter: { enabled: true } };

const toSrcSet = (template: string) =>
  IMAGE_RESOLUTIONS.map(
    width => `${template.replace('{width}', String(width))} ${width}w`,
  ).join(', ');

describe('next.config.js images', () => {
  it.each([
    ['default', {}],
    ['large images', { useLargeImages: true }],
    ['video collection', { mobileSize: '100vw', tabletSize: '100vw' }],
  ])(
    'renders the promo iChef widths through the adapter for WebP and fallback candidates (%s layout)',
    (_, layoutProps) => {
      const { container } = render(
        <ToggleContextProvider toggles={toggles}>
          <PromoImage src={TEMPLATE} alt="Promo image" {...layoutProps} />
        </ToggleContextProvider>,
      );

      expect(container.querySelector('img')).toHaveAttribute('data-nimg', '1');
      expect(
        container.querySelector('source[type="image/webp"]'),
      ).toHaveAttribute('srcset', toSrcSet(TEMPLATE));
      expect(container.querySelector('img')).toHaveAttribute(
        'srcset',
        toSrcSet(FALLBACK_TEMPLATE),
      );
    },
  );
});
