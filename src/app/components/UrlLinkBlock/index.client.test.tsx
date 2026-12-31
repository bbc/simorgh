import {
  render,
  screen,
  fireEvent,
  waitFor,
} from '../react-testing-library-with-providers';
import UrlLinkBlock from '.';

const mockTrackLiveLink = jest.fn();

jest.mock('#app/components/LivePagePromoExperiment/useLiveLinkTracker', () => ({
  __esModule: true,
  default: () => mockTrackLiveLink,
}));

const blocks = [
  {
    id: '91238901',
    type: 'fragment',
    model: { text: 'This is a link', attributes: [] },
  },
];

const liveHref = expect.stringMatching(/\/news\/live\/c0000000000o$/);

describe('UrlLinkBlock live-link redirect', () => {
  const assignSpy = jest
    .spyOn(window.location, 'assign')
    .mockImplementation(jest.fn());

  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterAll(() => {
    assignSpy.mockRestore();
  });

  it('waits for Optimizely to close before redirecting tracked left clicks', async () => {
    let resolveClose: () => void = jest.fn();
    const close = jest.fn(
      () =>
        new Promise<void>(resolve => {
          resolveClose = resolve;
        }),
    );
    mockTrackLiveLink.mockReturnValue({ close });

    render(
      <UrlLinkBlock
        locator="https://www.bbc.com/news/live/c0000000000o"
        blocks={blocks}
      />,
    );
    const notPrevented = fireEvent.click(screen.getByText('This is a link'), {
      button: 0,
    });

    expect(notPrevented).toBe(false);
    expect(mockTrackLiveLink).toHaveBeenCalledWith(
      liveHref,
      expect.any(Object),
    );
    await waitFor(() => expect(close).toHaveBeenCalledTimes(1));
    await Promise.resolve();
    expect(assignSpy).not.toHaveBeenCalled();

    resolveClose();

    await waitFor(() => expect(assignSpy).toHaveBeenCalledWith(liveHref));
  });
});
