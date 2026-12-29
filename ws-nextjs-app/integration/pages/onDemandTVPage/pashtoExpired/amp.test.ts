/**
 * @service pashto
 * @pathname /pashto/bbc_pashto_tv/tv/w172xtq7x8660m1
 */

describe('AMP on-demand TV heading', () => {
  it('renders a focusable accessible heading and a hidden visual title', () => {
    const heading = document.querySelector('h1#content[tabindex="-1"]');
    const title = document.querySelector('strong[aria-hidden="true"]');

    expect(heading).toHaveTextContent('د بي بي سي خبرونه , ۸ جون ۲۰۲۱');
    expect(title).toHaveTextContent('د بي بي سي خبرونه , نړۍ دا وخت');
    expect(title?.closest('[data-is-dark-ui="true"]')).toBeInTheDocument();
    expect(title?.className).toContain('legacy_onDemandTv__');
  });
});
