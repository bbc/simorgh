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

  it('closes Optimizely before redirecting tracked left clicks', async () => {
    const close = jest.fn().mockResolvedValue(undefined);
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
    expect(mockTrackLiveLink).toHaveBeenCalledWith(liveHref);
    await waitFor(() => expect(assignSpy).toHaveBeenCalledWith(liveHref));
    expect(close).toHaveBeenCalledTimes(1);
    expect(close.mock.invocationCallOrder[0]).toBeLessThan(
      assignSpy.mock.invocationCallOrder[0],
    );
  });
});
