type LiteHomePageTestData = {
  service: string;
  lang: string;
  dir: 'ltr' | 'rtl';
  title: string;
  firstArticle:
    | {
        title: string;
        link: string;
      }
    | undefined;
  hasLiteSwitch?: boolean;
};

export default ({
  service,
  lang,
  dir,
  title,
  firstArticle,
  hasLiteSwitch = false,
}: LiteHomePageTestData) => {
  if (!firstArticle) {
    throw new Error(`Missing first article in the ${service} homepage fixture`);
  }

  it('renders the homepage with the correct language and direction', () => {
    expect(document.documentElement).toHaveAttribute('lang', lang);
    expect(document.documentElement).toHaveAttribute('dir', dir);
    expect(document.querySelector('main[role="main"]')).toBeInTheDocument();
    expect(document.querySelector('main h1#content')).toHaveTextContent(/\S/);
    expect(
      document.querySelector('header [href="#content"]'),
    ).toBeInTheDocument();
    expect(document.title).toContain(title);
  });

  it('renders the first article with a link to its Lite page', () => {
    const article = document.querySelector(
      `main a[href="${firstArticle.link}.lite"]`,
    );

    expect(article).toBeInTheDocument();
    expect(article).toHaveTextContent(firstArticle.title);
  });

  it('omits article images and the client-side application bundle', () => {
    expect(document.querySelector('main picture')).not.toBeInTheDocument();
    expect(
      document.querySelector(
        'main img[src*="ichef."], main img[srcset*="ichef."]',
      ),
    ).not.toBeInTheDocument();
    expect(
      document.querySelector('script[src*="/_next/"]'),
    ).not.toBeInTheDocument();
  });

  it('links back to the canonical homepage without rewriting or opting back into Lite', () => {
    const canonicalUrl = `http://localhost:7081/${service}`;
    const summary = document.querySelector('[data-e2e="lite-summary"]');
    const returnLink = document.querySelector(
      hasLiteSwitch
        ? '[data-e2e="switch-to-main-site"]'
        : '[data-e2e="to-main-site"] a',
    );

    if (hasLiteSwitch) {
      expect(summary).not.toBeInTheDocument();
    } else {
      expect(summary).toBeInTheDocument();
    }

    expect(document.querySelector('link[rel="canonical"]')).toHaveAttribute(
      'href',
      canonicalUrl,
    );
    expect(returnLink).toHaveAttribute('href', canonicalUrl);
    expect(returnLink).toHaveAttribute('data-ignore-lite', 'true');
    expect(returnLink).toHaveAttribute('data-opt-out-lite', 'true');
    expect(returnLink).toHaveTextContent(/\S/);
  });
};
