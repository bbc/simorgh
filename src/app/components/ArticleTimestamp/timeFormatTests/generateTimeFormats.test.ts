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

const mockedWriteFile = jest.mocked(writeFile);

const requireGenerateTimeFormats = () =>
  jest.isolateModules(() => {
    // eslint-disable-next-line global-require
    require('./generateTimeFormats');
  });

describe('generateTimeFormats', () => {
  afterEach(jest.clearAllMocks);

  it('should run without errors', () => {
    expect(requireGenerateTimeFormats).not.toThrow();
    expect(mockedWriteFile).toHaveBeenCalled();
  });

  it('should catch errors', () => {
    mockedWriteFile.mockImplementation(() => {
      throw new Error();
    });

    expect(requireGenerateTimeFormats).toThrow();
    expect(mockedWriteFile).toHaveBeenCalled();
  });
});
