/**
 * @service afrique
 * @pathname /afrique/watch/c7yn6nznljdo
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
