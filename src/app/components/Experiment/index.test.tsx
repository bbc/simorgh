import { ReactNode, use, useEffect } from 'react';

import {
  OptimizelyContextProvider,
  ReactSDKClient,
} from '@optimizely/react-sdk';

import {
  act,
  render,
  screen,
  waitFor,
} from '#app/components/react-testing-library-with-providers';
import { ExperimentContext } from '#app/contexts/ExperimentContext';
import useOptimizelyVariation, {
  ExperimentType,
} from '#app/hooks/useOptimizelyVariation';
import Experiment from '.';

const SERVER_EXPERIMENT = 'newswb_ws_hindi_editorial_picks_follow_promo';
const OTHER_SERVER_EXPERIMENT = 'newswb_ws_hindi_map_save_later_promo';
const CLIENT_EXPERIMENT = 'newswb_ws_message_banner_cta_glow';
const OTHER_CLIENT_EXPERIMENT = 'test_other_client_experiment';

jest.mock('./experiments', () => {
  const actual = jest.requireActual('./experiments');
  return {
    ...actual,
    EXPERIMENTS: {
      ...actual.EXPERIMENTS,
      test_other_client_experiment: {
        variations: ['control', 'variant'],
        type: 'client',
      },
    },
  };
});

jest.mock('#app/hooks/useOptimizelyVariation', () => ({
  __esModule: true,
  ...jest.requireActual('#app/hooks/useOptimizelyVariation'),
  default: jest.fn(),
}));

const mockUseOptimizelyVariation = jest.mocked(useOptimizelyVariation);

const ContextReader = () => {
  const experiment = use(ExperimentContext);
  return <p data-testid="context">{JSON.stringify(experiment)}</p>;
};

const readContext = () =>
  JSON.parse(screen.getByTestId('context').textContent as string);

describe('Experiment', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('server-side', () => {
    const renderExperiment = () =>
      render(
        <Experiment name={SERVER_EXPERIMENT}>
          {variation => (
            <>
              <p data-testid="variation">{String(variation)}</p>
              <ContextReader />
            </>
          )}
        </Experiment>,
      );

    it('decides the experiment with the existing hook', () => {
      mockUseOptimizelyVariation.mockReturnValue('variant');
      renderExperiment();

      expect(mockUseOptimizelyVariation).toHaveBeenCalledWith({
        experimentName: SERVER_EXPERIMENT,
        experimentType: ExperimentType.SERVER_SIDE,
      });
    });

    it('renders children with the variation and provides it to descendants', () => {
      mockUseOptimizelyVariation.mockReturnValue('variant');
      renderExperiment();

      expect(screen.getByTestId('variation')).toHaveTextContent('variant');
      expect(readContext()).toEqual({
        experimentName: SERVER_EXPERIMENT,
        experimentVariant: 'variant',
      });
    });

    it('provides no experiment to descendants when the user is not bucketed', () => {
      mockUseOptimizelyVariation.mockReturnValue(null);
      renderExperiment();

      expect(screen.getByTestId('variation')).toHaveTextContent('null');
      expect(screen.getByTestId('context')).toHaveTextContent('null');
    });

    it('treats an off decision as not bucketed', () => {
      mockUseOptimizelyVariation.mockReturnValue('off');
      renderExperiment();

      expect(screen.getByTestId('variation')).toHaveTextContent('null');
      expect(screen.getByTestId('context')).toHaveTextContent('null');
    });

    it('provides the experiment to plain children', () => {
      mockUseOptimizelyVariation.mockReturnValue('variant');

      render(
        <Experiment name={SERVER_EXPERIMENT}>
          <ContextReader />
        </Experiment>,
      );

      expect(readContext()).toEqual({
        experimentName: SERVER_EXPERIMENT,
        experimentVariant: 'variant',
      });
    });

    describe('nested', () => {
      const renderNested = (variations: Record<string, string | null>) => {
        mockUseOptimizelyVariation.mockImplementation(
          ({ experimentName }) => variations[experimentName] ?? null,
        );

        render(
          <Experiment name={SERVER_EXPERIMENT}>
            <Experiment name={OTHER_SERVER_EXPERIMENT}>
              <ContextReader />
            </Experiment>
          </Experiment>,
        );
      };

      it('provides the inner experiment when the user is in both', () => {
        renderNested({
          [SERVER_EXPERIMENT]: 'variant',
          [OTHER_SERVER_EXPERIMENT]: 'registration_banner',
        });

        expect(readContext()).toEqual({
          experimentName: OTHER_SERVER_EXPERIMENT,
          experimentVariant: 'registration_banner',
        });
      });

      it('keeps the outer experiment when the user is not in the inner one', () => {
        renderNested({ [SERVER_EXPERIMENT]: 'variant' });

        expect(readContext()).toEqual({
          experimentName: SERVER_EXPERIMENT,
          experimentVariant: 'variant',
        });
      });
    });

    it('only allows registered experiment names', () => {
      // Type check only: an unregistered name has no type to decide with.
      const unregistered = (
        // @ts-expect-error not listed in ./experiments
        <Experiment name="not_an_experiment">{() => null}</Experiment>
      );

      expect(unregistered).toBeDefined();
    });

    it("only allows comparing the experiment's own variations", () => {
      mockUseOptimizelyVariation.mockReturnValue(null);

      render(
        <Experiment name={SERVER_EXPERIMENT}>
          {variation =>
            // @ts-expect-error not a variation of this experiment
            variation === 'not_a_variation' ? <p>Never</p> : null
          }
        </Experiment>,
      );
    });

    it('only allows activate on client-side experiments', () => {
      mockUseOptimizelyVariation.mockReturnValue(null);

      render(
        // @ts-expect-error server-side variations are chosen at the edge
        <Experiment name={SERVER_EXPERIMENT} activate>
          {() => null}
        </Experiment>,
      );
    });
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

    const ClientExperiment = ({ activate }: { activate?: boolean }) => (
      <Experiment name={CLIENT_EXPERIMENT} activate={activate}>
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

    beforeEach(() => {
      mountSpy.mockClear();
      // A fresh client per test, so decisions aren't shared between tests.
      decide = jest.fn(() => ({ variationKey: 'variant' }));
      optimizely = {
        onReady: jest.fn(() => Promise.resolve({ success: true })),
        decide,
      } as unknown as ReactSDKClient;
    });

    it('decides once for several experiments with the same name', async () => {
      render(
        withClient(
          <>
            <ClientExperiment />
            <ClientExperiment />
          </>,
        ),
      );

      await waitFor(() =>
        screen
          .getAllByTestId('variation')
          .forEach(element => expect(element).toHaveTextContent('variant')),
      );
      expect(decide).toHaveBeenCalledTimes(1);
      expect(mockUseOptimizelyVariation).not.toHaveBeenCalled();
    });

    it("doesn't show the previous experiment's variation when the name changes", async () => {
      const Renamable = ({
        name,
      }: {
        name: typeof CLIENT_EXPERIMENT | typeof OTHER_CLIENT_EXPERIMENT;
      }) => (
        <Experiment name={name as typeof CLIENT_EXPERIMENT}>
          {variation => <Child variation={variation} />}
        </Experiment>
      );
      const { rerender } = render(
        withClient(<Renamable name={CLIENT_EXPERIMENT} />),
      );
      await waitFor(() =>
        expect(screen.getByTestId('variation')).toHaveTextContent('variant'),
      );

      // The next experiment's decision stays pending.
      (optimizely.onReady as jest.Mock).mockReturnValueOnce(
        new Promise(jest.fn()),
      );
      rerender(withClient(<Renamable name={OTHER_CLIENT_EXPERIMENT} />));

      expect(screen.getByTestId('variation')).toHaveTextContent('null');
      expect(screen.getByTestId('context')).toHaveTextContent('null');
    });

    it('does not decide the experiment until activated', async () => {
      render(withClient(<ClientExperiment activate={false} />));

      await act(() => Promise.resolve());

      expect(decide).not.toHaveBeenCalled();
      expect(screen.getByTestId('variation')).toHaveTextContent('null');
      expect(screen.getByTestId('context')).toHaveTextContent('null');
    });

    describe('on a new page', () => {
      afterEach(() => {
        window.history.replaceState(null, '', '/');
      });

      const renderOnPage = async (url: string) => {
        window.history.replaceState(null, '', url);
        const { unmount } = render(withClient(<ClientExperiment />));
        await waitFor(() =>
          expect(screen.getByTestId('variation')).toHaveTextContent('variant'),
        );
        unmount();
      };

      it('decides again, including on returning to an earlier page', async () => {
        await renderOnPage('/a');
        await renderOnPage('/a');
        expect(decide).toHaveBeenCalledTimes(1);

        await renderOnPage('/b');
        await renderOnPage('/a');
        expect(decide).toHaveBeenCalledTimes(3);
      });
    });

    it('decides and provides the experiment once activated, without remounting children', async () => {
      const { rerender } = render(
        withClient(<ClientExperiment activate={false} />),
      );

      rerender(withClient(<ClientExperiment activate />));

      await waitFor(() =>
        expect(screen.getByTestId('variation')).toHaveTextContent('variant'),
      );
      expect(decide).toHaveBeenCalledWith(CLIENT_EXPERIMENT);
      expect(readContext()).toEqual({
        experimentName: CLIENT_EXPERIMENT,
        experimentVariant: 'variant',
      });
      expect(mountSpy).toHaveBeenCalledTimes(1);
    });

    describe('when wrappers go before the SDK is ready', () => {
      let becomeReady: () => void;

      beforeEach(() => {
        (optimizely.onReady as jest.Mock).mockReturnValueOnce(
          new Promise(resolve => {
            becomeReady = () => resolve({ success: true });
          }),
        );
      });

      it('records no impression when no wrapper is waiting', async () => {
        const { unmount } = render(withClient(<ClientExperiment />));

        unmount();
        await act(async () => becomeReady());

        expect(decide).not.toHaveBeenCalled();
      });

      it('still decides for a wrapper that is waiting', async () => {
        const { rerender } = render(
          withClient(
            <>
              <ClientExperiment />
              <ClientExperiment activate={false} />
            </>,
          ),
        );

        rerender(withClient(<ClientExperiment />));
        await act(async () => becomeReady());

        await waitFor(() =>
          expect(screen.getByTestId('variation')).toHaveTextContent('variant'),
        );
        expect(decide).toHaveBeenCalledTimes(1);
      });

      it('decides for a later wrapper after an earlier one went', async () => {
        const { unmount } = render(withClient(<ClientExperiment />));
        unmount();
        await act(async () => becomeReady());

        render(withClient(<ClientExperiment />));

        await waitFor(() =>
          expect(screen.getByTestId('variation')).toHaveTextContent('variant'),
        );
        expect(decide).toHaveBeenCalledTimes(1);
      });
    });

    it('does not decide again when activate is toggled off and on', async () => {
      const { rerender } = render(withClient(<ClientExperiment activate />));
      await waitFor(() =>
        expect(screen.getByTestId('variation')).toHaveTextContent('variant'),
      );

      rerender(withClient(<ClientExperiment activate={false} />));
      expect(screen.getByTestId('variation')).toHaveTextContent('null');

      rerender(withClient(<ClientExperiment activate />));
      await waitFor(() =>
        expect(screen.getByTestId('variation')).toHaveTextContent('variant'),
      );

      expect(decide).toHaveBeenCalledTimes(1);
    });

    it('does not decide when the Optimizely client fails to become ready', async () => {
      (optimizely.onReady as jest.Mock).mockResolvedValueOnce({
        success: false,
      });

      render(withClient(<ClientExperiment />));

      await act(() => Promise.resolve());

      expect(decide).not.toHaveBeenCalled();
      expect(screen.getByTestId('variation')).toHaveTextContent('null');
    });

    it('leaves the user unbucketed when the decision fails', async () => {
      decide.mockImplementationOnce(() => {
        throw new Error('decide failed');
      });

      render(withClient(<ClientExperiment />));

      await waitFor(() => expect(decide).toHaveBeenCalled());
      await act(() => Promise.resolve());

      expect(screen.getByTestId('variation')).toHaveTextContent('null');
      expect(screen.getByTestId('context')).toHaveTextContent('null');
    });
  });
});
