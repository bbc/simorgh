import { ReactNode, use, useEffect } from 'react';
import { act, render, screen, waitFor } from '@testing-library/react';
import {
  OptimizelyContextProvider,
  ReactSDKClient,
} from '@optimizely/react-sdk';
import useServerSide from '#app/hooks/useOptimizelyVariation/useServerSide';
import { ExperimentContext } from '#app/contexts/ExperimentContext';
import Experiment, { ExperimentName, ExperimentType } from '.';

// Cast so the tests don't depend on a real experiment.
const EXPERIMENT_NAME = 'my_experiment' as ExperimentName;

jest.mock('#app/hooks/useOptimizelyVariation/useServerSide', () => ({
  __esModule: true,
  default: jest.fn(),
}));

const ContextReader = () => {
  const experiment = use(ExperimentContext);
  return <p data-testid="context">{JSON.stringify(experiment)}</p>;
};

const renderExperiment = () =>
  render(
    <Experiment name={EXPERIMENT_NAME} type={ExperimentType.SERVER_SIDE}>
      {variation => (
        <>
          <p data-testid="variation">{String(variation)}</p>
          <ContextReader />
        </>
      )}
    </Experiment>,
  );

describe('Experiment', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('decides the experiment with the given name and type', () => {
    (useServerSide as jest.Mock).mockReturnValue('variant_1');
    renderExperiment();

    expect(useServerSide).toHaveBeenCalledWith('my_experiment', true);
  });

  it('renders children with the variation and provides it to descendants', () => {
    (useServerSide as jest.Mock).mockReturnValue('variant_1');
    renderExperiment();

    expect(screen.getByTestId('variation')).toHaveTextContent('variant_1');
    expect(
      JSON.parse(screen.getByTestId('context').textContent as string),
    ).toEqual({
      experimentName: 'my_experiment',
      experimentVariant: 'variant_1',
    });
  });

  it('provides no experiment to descendants when the user is not bucketed', () => {
    (useServerSide as jest.Mock).mockReturnValue(null);
    renderExperiment();

    expect(screen.getByTestId('variation')).toHaveTextContent('null');
    expect(screen.getByTestId('context')).toHaveTextContent('null');
  });

  it('renders plain children and provides the experiment to them', () => {
    (useServerSide as jest.Mock).mockReturnValue('variant_1');

    render(
      <Experiment name={EXPERIMENT_NAME} type={ExperimentType.SERVER_SIDE}>
        <ContextReader />
      </Experiment>,
    );

    expect(
      JSON.parse(screen.getByTestId('context').textContent as string),
    ).toEqual({
      experimentName: 'my_experiment',
      experimentVariant: 'variant_1',
    });
  });

  it('only allows activate on client-side experiments', () => {
    (useServerSide as jest.Mock).mockReturnValue(null);

    render(
      // @ts-expect-error server-side variations are chosen at the edge
      <Experiment
        name={EXPERIMENT_NAME}
        type={ExperimentType.SERVER_SIDE}
        activate
      >
        {() => null}
      </Experiment>,
    );
  });

  it('only allows registered experiment names', () => {
    (useServerSide as jest.Mock).mockReturnValue(null);

    render(
      // @ts-expect-error not listed in ./experiments
      <Experiment name="not_an_experiment" type={ExperimentType.SERVER_SIDE}>
        {() => null}
      </Experiment>,
    );
  });

  it("only allows comparing the experiment's own variations", () => {
    (useServerSide as jest.Mock).mockReturnValue(null);

    render(
      <Experiment name={EXPERIMENT_NAME} type={ExperimentType.SERVER_SIDE}>
        {variation =>
          // @ts-expect-error not a variation of any registered experiment
          variation === 'not_a_variation' ? <p>Never</p> : null
        }
      </Experiment>,
    );
  });

  describe('client-side', () => {
    const mountSpy = jest.fn();
    let decide: jest.Mock;
    let optimizely: ReactSDKClient;

    const Child = ({ variation }: { variation: string | null }) => {
      useEffect(() => {
        mountSpy();
      }, []);
      return (
        <>
          <p data-testid="variation">{String(variation)}</p>
          <ContextReader />
        </>
      );
    };

    const DeferredExperiment = ({ activate }: { activate: boolean }) => (
      <Experiment
        name={EXPERIMENT_NAME}
        type={ExperimentType.CLIENT_SIDE}
        activate={activate}
      >
        {variation => <Child variation={variation} />}
      </Experiment>
    );

    const ImmediateExperiment = () => (
      <Experiment name={EXPERIMENT_NAME} type={ExperimentType.CLIENT_SIDE}>
        {variation => <Child variation={variation} />}
      </Experiment>
    );

    const withClient = (children: ReactNode) => (
      <OptimizelyContextProvider
        value={{ optimizely, isServerSide: false, timeout: undefined }}
      >
        {children}
      </OptimizelyContextProvider>
    );

    const renderDeferred = (activate: boolean) =>
      withClient(<DeferredExperiment activate={activate} />);

    beforeEach(() => {
      mountSpy.mockClear();
      // A fresh client per test, so decisions aren't shared between tests.
      decide = jest.fn(() => ({ variationKey: 'variant_1' }));
      optimizely = {
        onReady: jest.fn(() => Promise.resolve({ success: true })),
        decide,
      } as unknown as ReactSDKClient;
    });

    it('decides once for several immediate experiments with the same name', async () => {
      render(
        withClient(
          <>
            <ImmediateExperiment />
            <ImmediateExperiment />
          </>,
        ),
      );

      await waitFor(() =>
        screen
          .getAllByTestId('variation')
          .forEach(element => expect(element).toHaveTextContent('variant_1')),
      );
      expect(decide).toHaveBeenCalledTimes(1);
      expect(useServerSide).not.toHaveBeenCalledWith(expect.anything(), true);
    });

    it('does not decide the experiment until activated', async () => {
      render(renderDeferred(false));

      await act(() => Promise.resolve());

      expect(decide).not.toHaveBeenCalled();
      expect(useServerSide).not.toHaveBeenCalledWith(expect.anything(), true);
      expect(screen.getByTestId('variation')).toHaveTextContent('null');
      expect(screen.getByTestId('context')).toHaveTextContent('null');
    });

    it('decides and provides the experiment once activated, without remounting children', async () => {
      const { rerender } = render(renderDeferred(false));

      rerender(renderDeferred(true));

      await waitFor(() =>
        expect(screen.getByTestId('variation')).toHaveTextContent('variant_1'),
      );
      expect(decide).toHaveBeenCalledTimes(1);
      expect(decide).toHaveBeenCalledWith('my_experiment');
      expect(
        JSON.parse(screen.getByTestId('context').textContent as string),
      ).toEqual({
        experimentName: 'my_experiment',
        experimentVariant: 'variant_1',
      });
      expect(mountSpy).toHaveBeenCalledTimes(1);
    });

    it('decides once for several deferred experiments with the same name', async () => {
      render(
        withClient(
          <>
            <DeferredExperiment activate />
            <DeferredExperiment activate />
          </>,
        ),
      );

      await waitFor(() =>
        expect(screen.getAllByTestId('variation')).toHaveLength(2),
      );
      await waitFor(() =>
        screen
          .getAllByTestId('variation')
          .forEach(element => expect(element).toHaveTextContent('variant_1')),
      );
      expect(decide).toHaveBeenCalledTimes(1);
    });

    it('does not decide again when activate is toggled off and on', async () => {
      const { rerender } = render(renderDeferred(true));
      await waitFor(() =>
        expect(screen.getByTestId('variation')).toHaveTextContent('variant_1'),
      );

      rerender(renderDeferred(false));
      expect(screen.getByTestId('variation')).toHaveTextContent('null');

      rerender(renderDeferred(true));
      await waitFor(() =>
        expect(screen.getByTestId('variation')).toHaveTextContent('variant_1'),
      );

      expect(decide).toHaveBeenCalledTimes(1);
    });

    it('tries again on a later activation if the client was not ready', async () => {
      (optimizely.onReady as jest.Mock).mockResolvedValueOnce({
        success: false,
      });

      const { rerender } = render(renderDeferred(true));
      await act(() => Promise.resolve());
      expect(decide).not.toHaveBeenCalled();

      rerender(renderDeferred(false));
      rerender(renderDeferred(true));

      await waitFor(() =>
        expect(screen.getByTestId('variation')).toHaveTextContent('variant_1'),
      );
      expect(decide).toHaveBeenCalledTimes(1);
    });

    it('does not decide when the Optimizely client fails to become ready', async () => {
      (optimizely.onReady as jest.Mock).mockResolvedValueOnce({
        success: false,
      });

      render(renderDeferred(true));

      await act(() => Promise.resolve());

      expect(decide).not.toHaveBeenCalled();
      expect(screen.getByTestId('variation')).toHaveTextContent('null');
    });
  });
});
