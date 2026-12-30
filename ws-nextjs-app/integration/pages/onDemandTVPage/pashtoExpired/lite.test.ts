/**
 * @service pashto
 * @pathname /pashto/bbc_pashto_tv/tv/w172xtq7x8660m1
 */

describe('Lite on-demand TV heading', () => {
  it('renders the hidden visual title with the Lite TV styles inlined', () => {
    const heading = document.querySelector('h1#content[tabindex="-1"]');
    const title = document.querySelector('strong[aria-hidden="true"]');
    const css = Array.from(document.querySelectorAll('head style'))
      .map(style => style.textContent)
      .join('');

    expect(heading).toHaveTextContent('د بي بي سي خبرونه , ۸ جون ۲۰۲۱');
    expect(title).toHaveTextContent('د بي بي سي خبرونه , نړۍ دا وخت');
    expect(title?.closest('[data-is-dark-ui="true"]')).toBeInTheDocument();
    expect(title?.className).toContain('legacy_onDemandTvLite__');
    expect(css).toContain('legacy_onDemandTvLite__');
    expect(css).toContain('OnDemandHeading_brandTitle__');
  });
});
