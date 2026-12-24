import { writeFile } from 'fs';

jest.mock('fs');
jest.mock('#utilities/serviceConfigs', () => ({
  service: {
    default: {
      datetimeLocale: 'en-gb',
      timezone: 'Europe/London',
    },
  },
}));

type WriteFileCallback = (error: NodeJS.ErrnoException | null) => void;

const mockedWriteFile = jest.mocked(writeFile);

const completeWriteWith = (error: NodeJS.ErrnoException | null) =>
  mockedWriteFile.mockImplementationOnce(((...args: unknown[]) => {
    const callback = args.at(-1) as WriteFileCallback;
    callback(error);
  }) as typeof writeFile);

const requireGenerateTimeFormats = () =>
  jest.isolateModules(() => {
    // eslint-disable-next-line global-require
    require('./generateTimeFormats');
  });

describe('generateTimeFormats', () => {
  const consoleInfo = jest.spyOn(console, 'info').mockImplementation();

  afterEach(jest.clearAllMocks);

  afterAll(() => consoleInfo.mockRestore());

  it('writes the generated formats to expectedFormats.json', () => {
    completeWriteWith(null);

    requireGenerateTimeFormats();

    expect(mockedWriteFile).toHaveBeenCalledWith(
      expect.stringMatching(/expectedFormats\.json$/),
      expect.stringContaining('"service"'),
      'utf8',
      expect.any(Function),
    );
    expect(consoleInfo).toHaveBeenCalledWith('done');
  });

  it('reports a write error without throwing', () => {
    const error = new Error('write failed');
    completeWriteWith(error);

    expect(requireGenerateTimeFormats).not.toThrow();
    expect(consoleInfo).toHaveBeenCalledWith('An Error Occurred -- ', error);
  });
});
