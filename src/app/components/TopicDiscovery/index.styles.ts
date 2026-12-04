import { css, Theme } from '@emotion/react';

import NO_JS_CLASSNAME from '#app/lib/noJs.const';
import pixelsToRem from '#app/utilities/pixelsToRem';

const styles = {
  section: ({ spacings, mq }: Theme) =>
    css({
      padding: `0 ${spacings.DOUBLE}rem 0 ${spacings.DOUBLE}rem`,

      [mq.GROUP_1_MAX_WIDTH]: {
        padding: `0 ${spacings.FULL}rem 0 ${spacings.FULL}rem`,
      },
      [mq.GROUP_4_MIN_WIDTH]: {
        padding: 0,
      },

      [`.${NO_JS_CLASSNAME} &`]: {
        display: 'none',
      },
    }),

  heading: ({ palette, spacings, fontSizes, fontVariants, isDarkUi }: Theme) =>
    css({
      ...fontVariants.sansBold,
      ...fontSizes.doublePica,
      color: isDarkUi ? palette.GREY_2 : palette.GREY_10,
      margin: 0,
      padding: `${spacings.DOUBLE}rem 0`,
    }),

  tabPanel: ({ spacings, mq, palette, isDarkUi }: Theme) =>
    css({
      paddingTop: `${spacings.DOUBLE}rem`,

      li: {
        width: `calc(50% - ${spacings.FULL}rem)`,
        marginInlineEnd: `${spacings.DOUBLE}rem`,
        borderTop: 'none',
        paddingTop: 0,

        '&:nth-of-type(2n)': {
          marginInlineEnd: 0,
        },

        '.promo-image': {
          width: '100%',
          display: 'block',

          ...(isDarkUi && {
            '[data-e2e="media-icon"]': {
              backgroundColor: palette.BLACK,
              color: palette.WHITE,

              '.external-svg': {
                color: palette.WHITE,
                "@supports not ((mask-image: url('')) or (-webkit-mask-image: url('')))":
                  { filter: 'invert(1)' },
                [mq.FORCED_COLOURS]: {
                  color: 'CanvasText',
                  filter: 'none',
                  "@supports not ((mask-image: url('')) or (-webkit-mask-image: url('')))":
                    {
                      '@media (prefers-color-scheme: dark)': {
                        filter: 'invert(1)',
                      },
                    },
                },
              },
            },
          }),

          'div div:last-child': {
            div: {
              padding: `${spacings.FULL}rem`,
              position: 'absolute',
              bottom: 0,

              '.external-svg': {
                width: `${spacings.DOUBLE}rem`,
                height: `${spacings.DOUBLE}rem`,
              },

              [mq.GROUP_2_MIN_WIDTH]: {
                position: 'relative',
              },
            },
          },
        },

        '.promo-text': {
          width: '100%',
          display: 'block',
          paddingInlineStart: 0,

          a: {
            color: isDarkUi ? palette.GREY_2 : palette.GREY_10,

            '&:visited': {
              color: isDarkUi ? palette.GREY_4 : palette.GREY_6,
            },
          },
        },
      },

      [mq.GROUP_3_MIN_WIDTH]: {
        li: {
          width: `calc(25% - 0.75rem)`,
          marginBottom: `${spacings.DOUBLE}rem`,

          '&:nth-of-type(2n):not(:last-of-type)': {
            marginInlineEnd: `${spacings.DOUBLE}rem`,
          },
        },
      },
    }),
  skeletonGrid: ({ spacings, mq }: Theme) =>
    css({
      display: 'grid',
      gap: `${spacings.DOUBLE}rem`,
      gridTemplateColumns: '1fr 1fr',

      [mq.GROUP_3_MIN_WIDTH]: {
        gridTemplateColumns: 'repeat(4, 1fr)',
      },
    }),
  skeletonCard: ({ spacings }: Theme) =>
    css({
      display: 'flex',
      flexDirection: 'column',
      gap: `${spacings.FULL}rem`,
    }),
  skeletonImage: ({ palette, isDarkUi }: Theme) =>
    css({
      width: '100%',
      aspectRatio: '16 / 9',
      border: `${pixelsToRem(2)}rem solid transparent`,
      background: isDarkUi
        ? `linear-gradient(to right, ${palette.GREY_7} 0%, ${palette.GREY_8} 100%)`
        : `linear-gradient(to right, ${palette.GREY_4} 0%, ${palette.GREY_3} 100%)`,
    }),
  skeletonTextLines: ({ spacings }: Theme) =>
    css({
      display: 'flex',
      flexDirection: 'column',
      gap: `${spacings.HALF}rem`,
    }),
  skeletonLine: ({ palette, isDarkUi }: Theme) =>
    css({
      height: `${pixelsToRem(12)}rem`,
      background: isDarkUi
        ? `linear-gradient(to right, ${palette.GREY_7} 0%, ${palette.GREY_8} 100%)`
        : `linear-gradient(to right, ${palette.GREY_4} 0%, ${palette.GREY_3} 100%)`,
    }),
  skeletonMoreAboutLinkContainer: () =>
    css({
      display: 'flex',
      alignItems: 'flex-start',
    }),
  skeletonMoreAboutLink: ({ palette, spacings, isDarkUi }: Theme) =>
    css({
      height: `${pixelsToRem(18)}rem`,
      width: '40%',
      marginTop: `${spacings.DOUBLE}rem`,
      background: isDarkUi
        ? `linear-gradient(to right, ${palette.GREY_7} 0%, ${palette.GREY_8} 100%)`
        : `linear-gradient(to right, ${palette.GREY_4} 0%, ${palette.GREY_3} 100%)`,
    }),
  moreAboutLink: ({ palette, fontSizes, fontVariants, isDarkUi }: Theme) =>
    css({
      ...fontVariants.sansBold,
      ...fontSizes.longPrimer,
      color: isDarkUi ? palette.GREY_2 : palette.GREY_10,
      display: 'inline-block',
      textDecoration: 'none',

      '&:hover': {
        textDecoration: 'underline',
      },
    }),
  errorMessage: ({ palette, fontSizes, fontVariants, isDarkUi }: Theme) =>
    css({
      ...fontVariants.sansRegular,
      ...fontSizes.pica,
      color: isDarkUi ? palette.GREY_2 : palette.GREY_10,
      margin: 0,
    }),
};

export default styles;
