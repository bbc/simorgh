import { renderToStaticMarkup } from 'react-dom/server';
import LiteRenderer from './LiteRenderer';

const renderLitePage = (props: { hasNoJsFallback?: boolean } = {}) =>
  renderToStaticMarkup(
    <LiteRenderer
      bodyContent={<main>Content</main>}
      helmetMetaTags={<meta />}
      helmetLinkTags={<link />}
      helmetScriptTags={<script />}
      htmlAttrs={{}}
      styles=""
      title={<title>Title</title>}
      {...props}
    />,
  );

describe('LiteRenderer', () => {
  it('adds the no-js class and a script to remove it when a no-js fallback is needed', () => {
    const html = renderLitePage({ hasNoJsFallback: true });

    expect(html).toContain('<html lang="en-GB" class="no-js">');
    expect(html).toContain("classList.remove('no-js')");
  });

  it('does not add the no-js class or removal script by default', () => {
    const html = renderLitePage();

    expect(html).not.toContain('no-js');
  });
});
