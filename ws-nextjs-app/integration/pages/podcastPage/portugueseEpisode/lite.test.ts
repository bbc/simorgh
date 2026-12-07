/**
 * @service portuguese
 * @pathname /portuguese/podcasts/p07r3r3t/p083x9gr
 */

describe('Lite podcast artwork', () => {
  it('omits the image container and its image sources', () => {
    expect(document.querySelector('main')).toBeInTheDocument();
    expect(document.querySelector('[data-e2e="on-demand-image"]')).toBeNull();
    expect(document.querySelector('main img, main amp-img')).toBeNull();
    expect(
      document.querySelector(
        'link[rel="preload"][as="image"][href*="/images/ic/"]',
      ),
    ).toBeNull();
  });
});
