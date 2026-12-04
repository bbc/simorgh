jest.mock('fs');

describe('copyPublicFiles', () => {
  const originalArgv = process.argv;

  afterEach(() => {
    process.argv = originalArgv;
    jest.clearAllMocks();
  });

  it.each([
    { args: [], includesStaticAssets: false },
    { args: ['--include-static-assets'], includesStaticAssets: true },
  ])(
    'copies images and fonts only when requested: $includesStaticAssets',
    ({ args, includesStaticAssets }) => {
      process.argv = ['node', 'copyPublicFiles.ts', ...args];

      jest.isolateModules(() => {
        const { cpSync } = jest.requireMock<typeof import('fs')>('fs');
        jest.requireActual('./copyPublicFiles');
        const options = jest.mocked(cpSync).mock.calls[0][2];

        expect(options?.filter?.('../public/images', 'public/images')).toBe(
          includesStaticAssets,
        );
        expect(options?.filter?.('../public/fonts', 'public/fonts')).toBe(
          includesStaticAssets,
        );
        expect(options?.filter?.('../public/sw.js', 'public/sw.js')).toBe(true);
      });
    },
  );
});
