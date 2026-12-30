/**
 * @service afrique
 * @pathname /afrique/articles/c7yn6nznljdo
 * @displayAds true
 */

import runGistTests from '../gistTests';
import runMediaPlayerCaptionTests from '../../../common/mediaPlayerCaption';
import runMediaPlayerPlaceholderTests from '../../../common/mediaPlayerPlaceholderTestsAmp';
import runImageCopyrightBBC from '../../../common/imageCopyrightBBC';
import { runAmpAdsTests } from '../../../common';

describe('AMP', () => {
  describe(pageType, () => {
    runGistTests();
    runMediaPlayerCaptionTests();
    runMediaPlayerPlaceholderTests();
    runImageCopyrightBBC();
    runAmpAdsTests();

    it.each([
      ['amp-geo-pending', 'none'],
      ['amp-geo-group-gbOrUnknown', 'none'],
      ['', 'block'],
    ])('applies ad geolocation visibility for %s', (geoClass, display) => {
      const access = document.querySelector<HTMLElement>(
        '[amp-access="data.toggles.ads.enabled"]',
      );
      if (!access) throw new Error('Expected an AMP ad');

      const originalClassName = document.body.className;
      document.body.classList.remove(
        'amp-geo-pending',
        'amp-geo-group-gbOrUnknown',
      );
      const wrapper = document.createElement('div');
      wrapper.className = geoClass;
      const clonedAccess = access.cloneNode(true) as HTMLElement;
      wrapper.appendChild(clonedAccess);
      document.body.appendChild(wrapper);

      const actualDisplay = window.getComputedStyle(clonedAccess).display;
      wrapper.remove();
      document.body.className = originalClassName;
      expect(actualDisplay).toBe(display);
    });
  });
});
