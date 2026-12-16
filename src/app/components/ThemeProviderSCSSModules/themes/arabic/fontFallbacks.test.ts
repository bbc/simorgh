import path from 'path';
import * as sass from 'sass';
import { theme } from '#app/components/ThemeProvider/themes/arabic';

describe('Arabic font fallbacks', () => {
  it('defines each fallback in both weights used by the Emotion and SCSS themes', () => {
    const { css } = sass.compile(path.join(__dirname, 'fontFallbacks.scss'));
    const faces = [...css.matchAll(/@font-face\s*\{([^}]+)\}/g)].map(
      ([, declarations]) => declarations,
    );
    const fontFamilies = [
      'Arabic Geeza fallback',
      'Arabic Noto fallback',
      'Arabic Tahoma fallback',
    ];

    (['regular', 'bold'] as const).forEach(weight => {
      const scssFontFamily = css.match(
        new RegExp(`--sans-${weight}-font-family:\\s*([^;]+);`),
      )?.[1];
      const emotionFontFamily =
        theme.typography.fontVariants.sans[weight].fontFamily;

      expect(scssFontFamily?.replace(/['"\s]/g, '')).toEqual(
        emotionFontFamily.replace(/['"\s]/g, ''),
      );
    });

    fontFamilies.forEach(fontFamily => {
      expect(theme.typography.fontVariants.sans.regular.fontFamily).toContain(
        fontFamily,
      );
      expect(theme.typography.fontVariants.sans.bold.fontFamily).toContain(
        fontFamily,
      );
      [400, 700].forEach(weight => {
        expect(
          faces.some(
            face =>
              face.includes(`"${fontFamily}"`) &&
              face.includes(`font-weight: ${weight}`) &&
              face.includes('src: local(') &&
              face.includes('size-adjust:'),
          ),
        ).toBe(true);
      });
    });
  });
});
