export default () => {
  describe('Ads', () => {
    const ads = Array.from(document.querySelectorAll('amp-ad'));

    it('renders at least one ad', () => {
      expect(ads.length).toBeGreaterThan(0);
    });

    ads.forEach(ad => {
      it('should be displayed', () => {
        expect(ad).toBeInTheDocument();
      });
      it('should have the following properties', () => {
        expect(ad).toMatchSnapshot();
      });
    });
  });
};
