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
import type { ContextProps } from '../FormContext';
import ErrorScreen from '.';

const mockSubmissionError = jest.fn<ContextProps['submissionError'], []>();

jest.mock('../FormContext', () => ({
  useFormContext: () => ({ submissionError: mockSubmissionError() }),
}));

jest.mock('#app/lib/analyticsUtils/sendBeacon', () =>
  jest.fn().mockResolvedValue(undefined),
);

jest.mock('#app/hooks/useOptimizelyVariation', () => ({
  __esModule: true,
  ...jest.requireActual('#app/hooks/useOptimizelyVariation'),
  default: jest.fn(),
}));

const MOCK_TITLE = 'Submit your suggestions';
const service = 'hindi';

describe('ErrorScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockSubmissionError.mockReturnValue(null);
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

  it.each([
    {
      name: 'generic error',
      submissionError: null,
      expectedError: { type: UGC_ERROR_TRACKING.CODE },
    },
    {
      name: 'closed campaign',
      submissionError: {
        message: 'Campaign is closed',
        code: 'ERR_CAMPAIGN_CLOSED',
        status: 400,
      },
      expectedError: {
        type: 'ERR_CAMPAIGN_CLOSED',
        code: '400',
        message: 'Campaign is closed',
      },
    },
    {
      name: 'server error without a service code',
      submissionError: {
        message: 'Submission service unavailable',
        status: 500,
      },
      expectedError: {
        type: UGC_ERROR_TRACKING.CODE,
        code: '500',
        message: 'Submission service unavailable',
      },
    },
  ])('tracks the $name', async ({ submissionError, expectedError }) => {
    mockSubmissionError.mockReturnValue(submissionError);
    const { rerender } = await act(() =>
      render(<ErrorScreen title={MOCK_TITLE} />, {
        service,
        pageType: UGC_PAGE,
        pageMetadata: {
          type: UGC_PAGE,
          atiAnalytics: { pageIdentifier: `${service}.send.page` },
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
              ...expectedError,
            },
          }),
        }),
      ),
    );
    rerender(<ErrorScreen title={MOCK_TITLE} />);
    expect(sendBeacon).toHaveBeenCalledTimes(1);
  });

  it('does not send an error when event tracking is disabled', async () => {
    mockSubmissionError.mockReturnValue({
      message: 'Campaign closed',
      code: 'ERR_CAMPAIGN_CLOSED',
      status: 400,
    });
    await act(() =>
      render(<ErrorScreen title={MOCK_TITLE} />, {
        service,
        pageType: UGC_PAGE,
        pageMetadata: {
          type: UGC_PAGE,
          atiAnalytics: { pageIdentifier: `${service}.send.page` },
        },
        toggles: { eventTracking: { enabled: false } },
      }),
    );

    expect(sendBeacon).not.toHaveBeenCalled();
  });
});
