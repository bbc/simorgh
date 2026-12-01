import {
  act,
  renderHook,
} from '#app/components/react-testing-library-with-providers';
import { renderHook as renderSSRHook } from '@testing-library/react-hooks/server';
import { ExperimentName } from '#app/components/Experiment/experiments';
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

// Registered experiments, one of each type.
const SERVER_EXPERIMENT = 'newswb_ws_hindi_editorial_picks_follow_promo';
const CLIENT_EXPERIMENT = 'newswb_ws_message_banner_cta_glow';

const mockServerSideHook = jest.mocked(useServerSide);
const mockClientSideHook = jest.mocked(useClientSide);

describe('useOptimizelyVariation custom hook', () => {
  beforeEach(() => {
    mockClientSideHook.mockReset();
    mockServerSideHook.mockReset();
  });

  const renderUseOptimizelyVariation = async ({
    experimentName,
    isServerSide,
    enabled,
  }: {
    experimentName: ExperimentName;
    isServerSide?: boolean;
    enabled?: boolean;
  }) => {
    const renderFunction = isServerSide ? renderSSRHook : renderHook;
    const { result } = await act(async () => {
      // The renderFunction type changes from its client-side variant its server-side variant when isServerSide is specified.
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-expect-error
      return renderFunction(() =>
        useOptimizelyVariation({
          experimentName,
          enabled,
        }),
      );
    });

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
    mockServerSideHook.mockReturnValueOnce('someServerSideVariation');

    const result = await renderUseOptimizelyVariation({
      experimentName: SERVER_EXPERIMENT,
      isServerSide: true,
    });

    expect(result).toEqual('someServerSideVariation');
  });

  it('should call the clientSide hook for a client-side experiment and return its variation', async () => {
    mockClientSideHook.mockReturnValueOnce('someClientSideVariation');
    mockServerSideHook.mockReturnValueOnce(null);

    const result = await renderUseOptimizelyVariation({
      experimentName: CLIENT_EXPERIMENT,
    });

    expect(result).toEqual('someClientSideVariation');
  });
});
