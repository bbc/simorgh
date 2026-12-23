/**
 * @service pashto
 * @pathname /pashto/bbc_pashto_radio/w3ct7cnw
 */

describe('AMP on-demand audio heading', () => {
  it('renders the focusable heading with the brand and episode title', () => {
    const heading = document.querySelector('h1#content[tabindex="-1"]');

    expect(heading).toBeInTheDocument();
    expect(heading?.querySelector('[role="text"]')).toBeInTheDocument();
    expect(
      heading?.querySelector('[data-testid="brand-title"]'),
    ).toHaveTextContent('ماښامنۍ خپرونه');
    expect(
      heading?.querySelector('[data-testid="sub-heading"]'),
    ).toHaveTextContent('Current Affairs Evening Programme');
  });
});
