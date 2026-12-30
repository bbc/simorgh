/**
 * @service afrique
 * @pathname /afrique/articles/c7yn6nznljdo
 */

import { runMediaPlayerTests } from '../../../common';
import runGistTests from '../gistTests';
import runImageCopyrightBBC from '../../../common/imageCopyrightBBC';

describe('Canonical', () => {
  describe(pageType, () => {
    runGistTests();
    runMediaPlayerTests(pageType);
    runImageCopyrightBBC();
  });
});
