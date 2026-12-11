import { css, type Theme } from '@emotion/react';

import pixelsToRem from '../../../utilities/pixelsToRem';

export default {
  list: () =>
    css({
      listStyle: 'none',
      padding: 0,
      margin: 0,
    }),

  listWithImage: () =>
    css({
      display: 'grid',
      gridTemplateColumns: 'auto 1fr',
    }),

  imageWrapper: ({ palette }: Theme) =>
    css({
      display: 'inline-flex',
      alignItems: 'flex-end',
      justifyContent: 'center',
      width: `${pixelsToRem(64)}rem`,
      height: `${pixelsToRem(64)}rem`,
      backgroundColor: `${palette.GREY_2}`,
      overflow: 'visible',
      marginInlineEnd: `${pixelsToRem(8)}rem`,
    }),

  imageWithNameAndRole: () =>
    css({
      gridRow: '1 / 3',
    }),

  imageWithNameOnly: () =>
    css({
      gridRow: '1',
    }),

  imageSrc: () =>
    css({
      width: `${pixelsToRem(64)}rem`,
      height: `${pixelsToRem(64)}rem`,
      borderRadius: '48px',
    }),

  contributorTextWrapper: () =>
    css({
      display: `block`,
    }),

  nameAlignCenter: () =>
    css({
      alignSelf: 'center',
    }),

  nameAlignEnd: () =>
    css({
      alignSelf: 'end',
    }),

  roleAlignStart: () =>
    css({
      alignSelf: 'start',
    }),
};
