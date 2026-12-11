/**
 * @service bengali
 * @pathname /bengali/listen/cpe4r4vmk5rdo
 */

import runMediaPlayerCaptionTests from '../../../common/mediaPlayerCaption';
import runMediaPlayerPlaceholderTests from '../../../common/mediaPlayerPlaceholderTestsAmp';
import runImageCopyrightBBC from '../../../common/imageCopyrightBBC';

describe('AMP', () => {
  describe(pageType, () => {
    runMediaPlayerCaptionTests();
    runMediaPlayerPlaceholderTests();
    runImageCopyrightBBC();
  });
});
