/** @jest-environment @happy-dom/jest-environment */
import { screen } from '@testing-library/react';
import useLiveLinkTracker from '#app/components/LivePagePromoExperiment/useLiveLinkTracker';
import {
  render,
  fireEvent,
  act,
} from '../../../components/react-testing-library-with-providers';
import InlineLinkContainer from './index';

jest.mock('#app/components/LivePagePromoExperiment/useLiveLinkTracker');

const fragmentBlock = (text, attributes = []) => ({
  id: '91238901',
  type: 'fragment',
  model: {
    text,
    attributes,
  },
});

const InlineLinkContext = ({ locator, isExternal, blocks, onClick }) => (
  <InlineLinkContainer
    locator={locator}
    blocks={blocks}
    isExternal={isExternal}
    onClick={onClick}
  />
);

describe('InlineLinkContainer', () => {
  const trackLiveLink = jest.fn();

  beforeEach(() => {
    trackLiveLink.mockReset();
    useLiveLinkTracker.mockReturnValue(trackLiveLink);
  });

  describe('internal link route', () => {
    it('should render correctly', () => {
      render(
        <InlineLinkContainer
          locator="https://www.bbc.com/news"
          blocks={[fragmentBlock('This is bold text for a link', ['bold'])]}
          isExternal={false}
        />,
        { service: 'news' },
      );
      expect(screen.getByRole('link')).toHaveAttribute('href', '/news');
    });
  });

  describe('external link accessibility', () => {
    it('should be explicitly marked "external" for screen reader users', () => {
      render(
        <InlineLinkContainer
          locator="https://www.example.com/"
          blocks={[fragmentBlock('This is a link')]}
          isExternal
        />,
        { service: 'news' },
      );
      expect(screen.getByRole('link')).toHaveAttribute(
        'aria-label',
        'This is a link, external',
      );
    });

    it('should be explicitly marked "external" for screen reader users & localised', () => {
      render(
        <InlineLinkContainer
          locator="https://www.example.com/"
          blocks={[fragmentBlock('این لینک هست')]}
          isExternal
        />,
        { service: 'persian' },
      );
      expect(screen.getByRole('link')).toHaveAttribute(
        'aria-label',
        'این لینک هست، خارجی',
      );
    });

    describe('onClick', () => {
      const mockOnClick = jest.fn();
      afterEach(() => {
        jest.clearAllMocks();
      });
      describe('onClick event on links', () => {
        it('tracks a live inline link and flushes before same-tab navigation', async () => {
          let finishFlush;
          const close = jest.fn(
            () =>
              new Promise(resolve => {
                finishFlush = resolve;
              }),
          );
          trackLiveLink.mockReturnValue({ close });
          const assign = jest.spyOn(window.location, 'assign');
          render(
            <InlineLinkContainer
              locator="/hausa/live/example"
              blocks={[fragmentBlock('Live updates')]}
            />,
            { service: 'hausa' },
          );

          fireEvent.click(screen.getByRole('link'));
          expect(trackLiveLink).toHaveBeenCalledWith(
            `${window.location.origin}/hausa/live/example`,
          );
          expect(close).toHaveBeenCalledTimes(1);
          expect(assign).not.toHaveBeenCalled();

          await act(async () => finishFlush());
          expect(assign).toHaveBeenCalledWith(
            `${window.location.origin}/hausa/live/example`,
          );
          assign.mockRestore();
        });

        it('preserves modified clicks without closing the SDK or navigating the current tab', () => {
          const close = jest.fn();
          trackLiveLink.mockReturnValue({ close });
          render(
            <InlineLinkContainer
              locator="/hausa/live/example"
              blocks={[fragmentBlock('Live updates')]}
            />,
          );
          fireEvent.click(screen.getByRole('link'), { ctrlKey: true });
          expect(trackLiveLink).toHaveBeenCalledTimes(1);
          expect(close).not.toHaveBeenCalled();
        });

        it('should send event when onClick is not undefined', () => {
          const { getByText } = render(
            <InlineLinkContext
              locator="https://www.bbc.com/news"
              isExternal={false}
              blocks={[fragmentBlock('This is a link')]}
              onClick={mockOnClick}
            />,
          );

          const linkButton = getByText('This is a link');

          expect(mockOnClick.mock.calls.length).toBe(0);

          fireEvent.click(linkButton, { button: 0 });

          expect(mockOnClick.mock.calls.length).toBe(1);
        });

        it('should not send event when onClick is undefined', () => {
          const { getByText } = render(
            <InlineLinkContext
              locator="https://www.bbc.com/news"
              isExternal={false}
              blocks={[fragmentBlock('This is a link')]}
              onClick={undefined}
            />,
          );

          const linkButton = getByText('This is a link');

          fireEvent.click(linkButton, { button: 0 });

          expect(mockOnClick.mock.calls.length).toBe(0);
        });
      });
    });
  });
});
