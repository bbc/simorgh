/**
 * @service afrique
 * @pathname /afrique/articles/c7yn6nznljdo
 */

import runGistTests from '../gistTests';
import runMediaPlayerCaptionTests from '../../../common/mediaPlayerCaption';
import runMediaPlayerPlaceholderTests from '../../../common/mediaPlayerPlaceholderTestsAmp';
import runImageCopyrightBBC from '../../../common/imageCopyrightBBC';

describe('AMP', () => {
  describe(pageType, () => {
    runGistTests();
    runMediaPlayerCaptionTests();
    runMediaPlayerPlaceholderTests();
    runImageCopyrightBBC();
  });
});
