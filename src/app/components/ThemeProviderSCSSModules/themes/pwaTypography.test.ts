import fs from 'fs';
import path from 'path';

const componentsPath = path.join(process.cwd(), 'src/app/components');
const emotionThemesPath = path.join(componentsPath, 'ThemeProvider/themes');
const scssThemesPath = path.join(
  componentsPath,
  'ThemeProviderSCSSModules/themes',
);

const PWA_TYPOGRAPHY_IMPORT = "@use '../../pwaTypography/reith.scss';";

const themeFiles = (directory: string) =>
  fs
    .readdirSync(directory, { recursive: true, encoding: 'utf8' })
    .filter(file => file.endsWith('.ts') && !file.endsWith('.test.ts'));

const emotionThemesWithPwaTypography = themeFiles(emotionThemesPath)
  .filter(file =>
    fs
      .readFileSync(path.join(emotionThemesPath, file), 'utf8')
      .includes('export const pwaTheme'),
  )
  .map(file => {
    const [service, variant] = file.replace('.ts', '').split(path.sep);

    return variant ? `${service}/${variant}` : `${service}/${service}`;
  })
  .sort();

const scssThemes = fs
  .readdirSync(scssThemesPath, { recursive: true, encoding: 'utf8' })
  .filter(file => file.endsWith('.module.scss'))
  .map(file => file.replace('.module.scss', '').split(path.sep).join('/'));

const scssThemesWithPwaTypography = scssThemes
  .filter(theme =>
    fs
      .readFileSync(path.join(scssThemesPath, `${theme}.module.scss`), 'utf8')
      .includes(PWA_TYPOGRAPHY_IMPORT),
  )
  .sort();

describe('PWA typography service parity', () => {
  it('is enabled for the same services as the Emotion ThemeProvider', () => {
    expect(emotionThemesWithPwaTypography.length).toBeGreaterThan(0);
    expect(scssThemesWithPwaTypography).toEqual(emotionThemesWithPwaTypography);
  });

  it('is imported after the base font variants so it wins the cascade', () => {
    scssThemesWithPwaTypography.forEach(theme => {
      const contents = fs.readFileSync(
        path.join(scssThemesPath, `${theme}.module.scss`),
        'utf8',
      );

      expect(contents.indexOf(PWA_TYPOGRAPHY_IMPORT)).toBeGreaterThan(
        contents.indexOf("@use '../../fontVariants/"),
      );
    });
  });

  it('is not imported by services without PWA typography', () => {
    const servicesWithoutPwaTypography = scssThemes.filter(
      theme => !scssThemesWithPwaTypography.includes(theme),
    );

    expect(servicesWithoutPwaTypography).toContain('news/news');
    servicesWithoutPwaTypography.forEach(theme => {
      expect(
        fs.readFileSync(
          path.join(scssThemesPath, `${theme}.module.scss`),
          'utf8',
        ),
      ).not.toContain(PWA_TYPOGRAPHY_IMPORT);
    });
  });
});
