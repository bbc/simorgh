import { css, Theme } from '@emotion/react';
import oncePerTheme, { themeStyles } from './oncePerTheme';

const lightTheme = { isDarkUi: false } as Theme;
const darkTheme = { isDarkUi: true } as Theme;

describe('oncePerTheme', () => {
  it('builds once for each theme', () => {
    const build = jest.fn(({ isDarkUi }: Theme) =>
      isDarkUi ? 'dark' : 'light',
    );
    const getResult = oncePerTheme(build);

    expect(
      [lightTheme, darkTheme, lightTheme, darkTheme].map(getResult),
    ).toEqual(['light', 'dark', 'light', 'dark']);
    expect(build).toHaveBeenCalledTimes(2);
  });

  it('keeps each named style separate', () => {
    const styles = themeStyles({
      heading: ({ isDarkUi }) => css({ color: isDarkUi ? 'white' : 'black' }),
      body: () => css({ margin: 0 }),
    });

    expect(styles.heading(lightTheme).styles).toContain('color:black;');
    expect(styles.heading(darkTheme).styles).toContain('color:white;');
    expect(styles.body(lightTheme).styles).toContain('margin:0;');
    expect(styles.heading(lightTheme)).toBe(styles.heading(lightTheme));
  });
});
