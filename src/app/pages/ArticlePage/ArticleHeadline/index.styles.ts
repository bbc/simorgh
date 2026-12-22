import { css, Theme } from '@emotion/react';

import pixelsToRem from '#app/utilities/pixelsToRem';

export default {
  liteSiteLinkContainer: ({ mq }: Theme) =>
    css({
      marginBottom: `${pixelsToRem(20)}rem`,
      [mq.GROUP_3_MIN_WIDTH]: {
        marginBottom: `${pixelsToRem(28)}rem`,
      },
    }),
};
