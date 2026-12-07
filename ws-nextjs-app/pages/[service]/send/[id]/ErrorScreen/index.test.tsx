import {
  act,
  render,
  waitFor,
} from '#app/components/react-testing-library-with-providers';
import sendBeacon from '#app/lib/analyticsUtils/sendBeacon';
import { UGC_PAGE } from '#app/routes/utils/pageTypes';
import mockIdctaConfig from '#app/contexts/AccountContext/mocks';
import mockMatchMedia from '#testHelpers/mockMatchMedia';
import { UGC_ERROR_TRACKING } from '../analytics.const';
import ErrorScreen from '.';

jest.mock('#app/lib/analyticsUtils/sendBeacon', () =>
  jest.fn().mockResolvedValue(undefined),
);

jest.mock('#app/hooks/useOptimizelyVariation', () => ({
  __esModule: true,
  ...jest.requireActual('#app/hooks/useOptimizelyVariation'),
  default: jest.fn(),
}));

const MOCK_TITLE = 'Submit your suggestions';

describe('ErrorScreen', () => {
  beforeEach(() => {
    jest.restoreAllMocks();
    jest.clearAllMocks();
    mockMatchMedia();
  });

  it('Should have an H1 tag', async () => {
    const { container } = await act(() =>
      render(<ErrorScreen title={MOCK_TITLE} />),
    );

    const h1 = container.querySelector('h1');

    expect(h1?.innerHTML).toBe('Sorry, your message could not be sent.');
  });

  it('Should have a P tag', async () => {
    const { container } = await act(() =>
      render(<ErrorScreen title={MOCK_TITLE} />),
    );

    const p = container.querySelector('p');

    expect(p?.innerHTML).toBe('Please try again later.');
  });

  it('tracks the form error stage', async () => {
    await act(() =>
      render(<ErrorScreen title={MOCK_TITLE} />, {
        service: 'hindi',
        pageType: UGC_PAGE,
        pageMetadata: {
          type: UGC_PAGE,
          atiAnalytics: { pageIdentifier: 'hindi.send.page' },
        },
        idctaConfig: { ...mockIdctaConfig, initialIsSignedIn: true },
        toggles: { eventTracking: { enabled: true } },
      }),
    );

    await waitFor(() =>
      expect(sendBeacon).toHaveBeenCalledWith(
        expect.objectContaining({
          eventDetails: expect.objectContaining({
            error: {
              engine: UGC_ERROR_TRACKING.FEATURE,
              name: UGC_ERROR_TRACKING.ACTION,
              type: UGC_ERROR_TRACKING.CODE,
            },
          }),
        }),
      ),
    );
  });

  it('does not send an error when event tracking is disabled', async () => {
    await act(() =>
      render(<ErrorScreen title={MOCK_TITLE} />, {
        service: 'hindi',
        pageType: UGC_PAGE,
        pageMetadata: {
          type: UGC_PAGE,
          atiAnalytics: { pageIdentifier: 'hindi.send.page' },
        },
        toggles: { eventTracking: { enabled: false } },
      }),
    );

    expect(sendBeacon).not.toHaveBeenCalled();
  });
});
