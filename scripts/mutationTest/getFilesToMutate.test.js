const getFilesToMutate = require('./getFilesToMutate');

describe('getFilesToMutate', () => {
  it('keeps production source files under src', () => {
    const files = [
      'src/app/components/Byline/index.tsx',
      'src/app/lib/utilities/getUrl.js',
      'src/app/hooks/useToggle/index.jsx',
      'src/app/routes/utils/fetchPageData/index.ts',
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
    'ws-nextjs-app/pages/[service]/live/[id]/LivePageLayout.tsx',
    'scripts/mutationTest/index.js',
    'package.json',
  ])('excludes %s', filePath => {
    expect(getFilesToMutate([filePath])).toEqual([]);
  });
});
