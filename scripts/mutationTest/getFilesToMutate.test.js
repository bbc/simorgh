const getFilesToMutate = require('./getFilesToMutate');

describe('getFilesToMutate', () => {
  it('keeps production source files under src and ws-nextjs-app', () => {
    const files = [
      'src/app/components/Byline/index.tsx',
      'src/app/lib/utilities/getUrl.js',
      'src/app/hooks/useToggle/index.jsx',
      'src/app/routes/utils/fetchPageData/index.ts',
      'ws-nextjs-app/pages/[service]/live/[id]/LivePageLayout.tsx',
      'ws-nextjs-app/utilities/deriveVariant/index.ts',
      'ws-nextjs-app/renderers/litePageTransforms/index.ts',
      'ws-nextjs-app/scripts/DevCssExtractLoader.cjs',
    ];

    expect(getFilesToMutate(files)).toEqual(files);
  });

  it.each([
    'src/app/components/Byline/index.test.tsx',
    'src/app/components/Byline/index.stories.tsx',
    'src/app/components/Byline/index.styles.ts',
    'src/app/components/Byline/fixture.ts',
    'src/app/components/Byline/fixtures/index.ts',
    'src/app/components/Byline/__tests__/helpers.js',
    'src/app/components/Byline/__mocks__/index.js',
    'src/testHelpers/jest-setup.js',
    'src/integration/pages/articles/index.js',
    'src/app/models/types/global.d.ts',
    'src/app/components/Byline/index.module.scss',
    'ws-nextjs-app/next.config.js',
    'ws-nextjs-app/global.d.ts',
    'ws-nextjs-app/utilities/deriveVariant/index.test.ts',
    'ws-nextjs-app/integration/pages/live/index.ts',
    'ws-nextjs-app/cypress/support/commands.ts',
    'ws-nextjs-app/playwright/utilities/index.ts',
    'scripts/mutationTest/index.js',
    'package.json',
  ])('excludes %s', filePath => {
    expect(getFilesToMutate([filePath])).toEqual([]);
  });
});
