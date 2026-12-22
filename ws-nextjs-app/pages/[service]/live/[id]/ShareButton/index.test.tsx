import userEvent from '@testing-library/user-event';

import {
  act,
  render,
  screen,
} from '#app/components/react-testing-library-with-providers';
import mockMatchMedia from '#testHelpers/mockMatchMedia';
import ShareButton from '.';

jest.mock('#app/hooks/useOptimizelyVariation', () => ({
  __esModule: true,
  ...jest.requireActual('#app/hooks/useOptimizelyVariation'),
  default: jest.fn(),
}));

const share = jest.fn().mockImplementation(() => Promise.resolve());
Object.assign(navigator, {
  share,
});

describe('ShareButton', () => {
  beforeEach(() => {
    mockMatchMedia();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  const mockShareButtonProps = {
    eventTrackingData: {
      componentName: 'foo',
    },
    contentId: 'urn:foo',
    headline: 'bar',
  };

  it('renders a decorative share mask that follows the button foreground', async () => {
    await act(async () => {
      render(<ShareButton {...mockShareButtonProps} />);
    });
    const icon = screen
      .getByRole('button')
      .querySelector<HTMLElement>('.external-svg');

    expect(icon?.tagName).toBe('SPAN');
    expect(icon).toHaveAttribute('aria-hidden', 'true');
    expect(icon).toHaveClass('mask');
    expect(icon?.style.getPropertyValue('--icon-source')).toContain(
      'images/icons/share.svg',
    );
  });

  it('should call the navigator share api when clicked', async () => {
    const user = userEvent.setup();
    await act(async () => {
      render(<ShareButton {...mockShareButtonProps} />);
    });

    const shareButton = screen.getByRole('button');
    await user.click(shareButton);

    expect(navigator.share).toHaveBeenCalled();
  });

  it('should bring focus to the button after it has been clicked', async () => {
    const user = userEvent.setup();
    await act(async () => {
      render(<ShareButton {...mockShareButtonProps} />);
    });

    const shareButton = screen.getByRole('button');
    await user.click(shareButton);

    expect(shareButton).toHaveFocus();
  });
});
