import {
  act,
  renderHook,
} from '#app/components/react-testing-library-with-providers';
import { ExperimentName } from '#app/components/Experiment/experiments';
import isLive from '#lib/utilities/isLive';
import useOptimizelyVariation from '.';
import useServerSide from './useServerSide';
import useClientSide from './useClientSide';

jest.mock('./useServerSide', () => ({
  __esModule: true,
  default: jest.fn(),
}));

jest.mock('./useClientSide', () => ({
  __esModule: true,
  default: jest.fn(),
}));

jest.mock('#lib/utilities/isLive', () => ({
  __esModule: true,
  default: jest.fn(() => false),
}));

// Registered experiments, one of each type.
const SERVER_EXPERIMENT = 'newswb_ws_hindi_editorial_picks_follow_promo';
const CLIENT_EXPERIMENT = 'newswb_ws_message_banner_cta_glow';

const mockServerSideHook = jest.mocked(useServerSide);
const mockClientSideHook = jest.mocked(useClientSide);
const mockIsLive = jest.mocked(isLive);

describe('useOptimizelyVariation custom hook', () => {
  beforeEach(() => {
    mockClientSideHook.mockReset();
    mockServerSideHook.mockReset();
  });

  const renderUseOptimizelyVariation = async ({
    experimentName,
    enabled,
  }: {
    experimentName: ExperimentName;
    enabled?: boolean;
  }) => {
    const { result } = await act(async () =>
      renderHook(() => useOptimizelyVariation({ experimentName, enabled })),
    );

    return result.current;
  };

  it('passes enabled to the client side hook, defaulting to true', async () => {
    mockClientSideHook.mockReturnValue(null);

    await renderUseOptimizelyVariation({ experimentName: CLIENT_EXPERIMENT });
    expect(mockClientSideHook).toHaveBeenLastCalledWith(
      CLIENT_EXPERIMENT,
      true,
    );
    expect(mockServerSideHook).toHaveBeenLastCalledWith(
      CLIENT_EXPERIMENT,
      false,
    );

    await renderUseOptimizelyVariation({
      experimentName: CLIENT_EXPERIMENT,
      enabled: false,
    });
    expect(mockClientSideHook).toHaveBeenLastCalledWith(
      CLIENT_EXPERIMENT,
      false,
    );
  });

  it('only allows registered experiment names', () => {
    // Type check only: never called.
    const useTypeCheck = () =>
      useOptimizelyVariation({
        // @ts-expect-error not listed in Experiment/experiments
        experimentName: 'not_an_experiment',
      });
    expect(useTypeCheck).toBeDefined();
  });

  it('should call the serverSide hook for a server-side experiment and return its variation', async () => {
    mockClientSideHook.mockReturnValueOnce(null);
    mockServerSideHook.mockReturnValueOnce('variant');

    const result = await renderUseOptimizelyVariation({
      experimentName: SERVER_EXPERIMENT,
    });

    expect(result).toEqual('variant');
  });

  it('should call the clientSide hook for a client-side experiment and return its variation', async () => {
    mockClientSideHook.mockReturnValueOnce('variant');
    mockServerSideHook.mockReturnValueOnce(null);

    const result = await renderUseOptimizelyVariation({
      experimentName: CLIENT_EXPERIMENT,
    });

    expect(result).toEqual('variant');
  });

  describe('when Optimizely returns a variation the registry does not list', () => {
    let warn: jest.SpyInstance;

    beforeEach(() => {
      warn = jest.spyOn(console, 'warn').mockImplementation(jest.fn());
    });

    afterEach(() => {
      warn.mockRestore();
      mockIsLive.mockReturnValue(false);
    });

    it('warns outside Live', async () => {
      mockClientSideHook.mockReturnValue('not_registered');
      mockServerSideHook.mockReturnValue(null);

      await renderUseOptimizelyVariation({ experimentName: CLIENT_EXPERIMENT });

      expect(warn).toHaveBeenCalledWith(
        expect.stringContaining(`"not_registered" for ${CLIENT_EXPERIMENT}`),
      );
    });

    it('does not warn on Live', async () => {
      mockIsLive.mockReturnValue(true);
      mockClientSideHook.mockReturnValue('not_registered');
      mockServerSideHook.mockReturnValue(null);

      await renderUseOptimizelyVariation({ experimentName: CLIENT_EXPERIMENT });

      expect(warn).not.toHaveBeenCalled();
    });

    it('does not warn for a registered variation', async () => {
      mockClientSideHook.mockReturnValue('variant');
      mockServerSideHook.mockReturnValue(null);

      await renderUseOptimizelyVariation({ experimentName: CLIENT_EXPERIMENT });

      expect(warn).not.toHaveBeenCalled();
    });
  });
});
