const runOnDemandImageLiteTests = () => {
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

  it('excludes the unused artwork component CSS', () => {
    const css = Array.from(document.querySelectorAll('head > style'))
      .map(element => element.textContent)
      .join('');

    expect(css).not.toContain('.OnDemandImage_');
  });
};

export default runOnDemandImageLiteTests;
