export default () => {
  describe('Media Player Caption', () => {
    it('should have a caption under the media player', () => {
      const figcaptionEl = document.querySelector(
        '[data-e2e="media-loader__container"] > figcaption',
      );

      expect(figcaptionEl).toBeInTheDocument();
      expect(figcaptionEl?.textContent).toMatchSnapshot();
    });
  });
};
