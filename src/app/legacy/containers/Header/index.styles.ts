import { MAX_NAV_ITEM_HEIGHT } from '#app/components/Navigation/index.styles';
import pixelsToRem from '#app/utilities/pixelsToRem';
import { css, Theme } from '@emotion/react';

const SVG_WRAPPER_MAX_WIDTH_ABOVE_1280PX = '63rem';
const LOGO_ASPECT_RATIO = 168 / 48;
const SVG_HEIGHT = 32;

export default {
  banner: ({ palette, mq, spacings }: Theme) =>
    css({
      background: palette.WHITE,
      width: '100%',
      maxWidth: `calc(${SVG_WRAPPER_MAX_WIDTH_ABOVE_1280PX} + ${spacings.QUADRUPLE}rem)`,
      margin: '0 auto',
      padding: `0 ${spacings.DOUBLE}rem`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      height: '4rem',

      [mq.GROUP_3_MIN_WIDTH]: {
        justifyContent: 'flex-start',
      },

      a: {
        marginTop: `${pixelsToRem(5)}rem`,
      },
    }),
  headerBrand: ({ mq, spacings }: Theme) =>
    css({
      minHeight: `${pixelsToRem(MAX_NAV_ITEM_HEIGHT)}rem`,
      zIndex: 999,
      [mq.GROUP_1_MIN_WIDTH]: {
        minHeight: `${pixelsToRem(MAX_NAV_ITEM_HEIGHT)}rem`,
      },

      [mq.GROUP_2_MIN_WIDTH]: {
        padding: `0 ${spacings.FULL}rem`,
        minHeight: `${pixelsToRem(MAX_NAV_ITEM_HEIGHT)}rem`,
      },
      [mq.GROUP_3_MIN_WIDTH]: {
        padding: `0 ${spacings.DOUBLE}rem`,
        minHeight: `${pixelsToRem(MAX_NAV_ITEM_HEIGHT)}rem`,
      },

      '.brand-link': {
        paddingTop: `${pixelsToRem(2)}rem`,

        svg: {
          height: '1.5rem',

          [mq.GROUP_3_MIN_WIDTH]: {
            height: '1.875rem',
          },
        },
        [mq.GROUP_1_MIN_WIDTH]: {
          // flex: '0 1 auto',
          minWidth: 0,
        },
      },
      '.brand-svg-wrapper': {
        [mq.GROUP_1_MIN_WIDTH]: {
          flexWrap: 'nowrap',
        },
      },
      '.script-link-wrapper': {
        [mq.GROUP_0_MAX_WIDTH]: {
          // flexBasis: '100%',
          margin: `0 0 ${spacings.FULL}rem 0`,
        },
        [mq.GROUP_1_MIN_WIDTH]: {
          alignItems: 'center',
        },
      },
    }),
  logoSvg: ({ palette }: Theme) =>
    css({
      boxSizing: 'content-box',
      color: palette.BLACK,
      fill: 'currentColor',
      height: `${SVG_HEIGHT}px`,
      maxWidth: `${LOGO_ASPECT_RATIO * SVG_HEIGHT}px`,
    }),
  toggleContainer: ({ spacings }: Theme) =>
    css({
      position: 'relative',
      display: 'flex',
      flexDirection: 'row-reverse',
      alignItems: 'center',
      gap: spacings.QUINTUPLE,
    }),
  removeLiteSiteOnboarding: ({ mq }: Theme) =>
    css({
      [mq.GROUP_3_MIN_WIDTH]: {
        display: 'block',
      },
      display: 'none',
    }),
};
