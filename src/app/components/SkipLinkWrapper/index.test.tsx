import userEvent from '@testing-library/user-event';
import {
  render,
  screen,
} from '#app/components/react-testing-library-with-providers';
import SkipLinkWrapper from '.';

describe('SkipLinkWrapper', () => {
  it('renders a tokenised skip link and a focusable hidden destination after its children', () => {
    render(
      <SkipLinkWrapper
        endTextId="end-of-content"
        terms={{ '%title%': 'Foo Bar' }}
        text="Skip %title% content"
        endTextVisuallyHidden="End of %title%"
      >
        <span>Foo Bar content</span>
      </SkipLinkWrapper>,
    );

    const skipLink = screen.getByRole('link', { name: 'Skip Foo Bar content' });
    const endText = screen.getByText('End of Foo Bar');
    const child = screen.getByText('Foo Bar content');

    expect(skipLink).toHaveAttribute('href', '#end-of-content');
    expect(endText.tagName).toBe('P');
    expect(endText).toHaveAttribute('id', 'end-of-content');
    expect(endText).toHaveAttribute('tabindex', '-1');
    expect(child.compareDocumentPosition(endText)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });

  it('renders the link and destination text when terms are omitted', () => {
    render(
      <SkipLinkWrapper
        endTextId="end-of-content"
        text="Skip content"
        endTextVisuallyHidden="End of content"
      >
        <span>Page content</span>
      </SkipLinkWrapper>,
    );

    expect(screen.getByRole('link', { name: 'Skip content' })).toHaveAttribute(
      'href',
      '#end-of-content',
    );
    expect(screen.getByText('End of content')).toHaveAttribute(
      'id',
      'end-of-content',
    );
  });

  it('describes the skip link by the given element when describedById is set', () => {
    render(
      <SkipLinkWrapper
        endTextId="end-of-content"
        text="Skip content"
        endTextVisuallyHidden="End of content"
        describedById="caption"
      >
        <span>Page content</span>
      </SkipLinkWrapper>,
    );

    expect(screen.getByRole('link', { name: 'Skip content' })).toHaveAttribute(
      'aria-describedby',
      'caption',
    );
  });

  it('can be reached with the keyboard', async () => {
    const user = userEvent.setup();

    render(
      <SkipLinkWrapper
        endTextId="end-of-content"
        terms={{ '%title%': 'content' }}
        text="Skip %title%"
        endTextVisuallyHidden="End of %title%"
      >
        <span>Page content</span>
      </SkipLinkWrapper>,
    );

    await user.tab();

    expect(screen.getByRole('link', { name: 'Skip content' })).toHaveFocus();
  });
});
