/**
 * @service afrique
 * @pathname /afrique/topics
 */

import afrique from '#app/lib/config/fixtures/afrique';
import hausa from '#app/lib/config/fixtures/hausa';

const services = [
  { name: 'afrique', fixture: afrique, pageLabel: 'Page {x} de {y}' },
  { name: 'hausa', fixture: hausa, pageLabel: 'Page {x} of {y}' },
];

describe('Canonical topics index', () => {
  describe.each(services)('$name', ({ name, fixture, pageLabel }) => {
    const { topics } = fixture;
    if (!topics || topics.length <= 100) {
      throw new Error(`${name} requires more than one page of topics`);
    }
    const pageCount = Math.ceil(topics.length / 100);

    it.each([
      { query: '', activePage: 1 },
      { query: '?page=2', activePage: 2 },
      { query: '?page=999', activePage: pageCount },
    ])(
      'renders the expected topics for "$query"',
      async ({ query, activePage }) => {
        const response = await fetch(
          `http://localhost:7081/${name}/topics${query}`,
        );
        expect(response.status).toBe(200);
        if (process.env.DEV_MODE !== 'true') {
          expect(response.headers.get('cache-control')).toBe(
            'public, stale-if-error=2400, stale-while-revalidate=960, max-age=240',
          );
        }

        // Avoid loading external stylesheets when parsing additional responses.
        const responseHtml = (await response.text()).replace(
          /<link\b[^>]*\brel="stylesheet"[^>]*>/g,
          '',
        );
        const html = new DOMParser().parseFromString(responseHtml, 'text/html');
        const section = html.querySelector(`[data-testid="${name}-topics"]`);
        expect(section?.querySelector('h1')?.textContent).toBe(
          fixture.headline,
        );

        const links = Array.from(section?.querySelectorAll('li a') ?? []).map(
          link => ({
            title: link.textContent,
            href: link.getAttribute('href'),
          }),
        );
        expect(links).toEqual(
          topics.slice((activePage - 1) * 100, activePage * 100).map(topic => ({
            title: topic.topicName,
            href: topic.topicUrl,
          })),
        );

        const pagination = html.querySelector(
          '[data-testid="topic-pagination"]',
        );
        const summary = pageLabel
          .replace('{x}', String(activePage))
          .replace('{y}', String(pageCount));
        expect(
          pagination?.querySelector('[data-testid="topic-pagination-summary"]')
            ?.textContent,
        ).toBe(summary);
        expect(
          pagination
            ?.querySelector('[aria-current="page"]')
            ?.getAttribute('href'),
        ).toBe(`?page=${activePage}`);
        expect(
          pagination
            ?.querySelector('[aria-labelledby="pagination-previous-page"]')
            ?.getAttribute('href') ?? null,
        ).toBe(activePage > 1 ? `?page=${activePage - 1}` : null);
        expect(
          pagination
            ?.querySelector('[aria-labelledby="pagination-next-page"]')
            ?.getAttribute('href') ?? null,
        ).toBe(activePage < pageCount ? `?page=${activePage + 1}` : null);

        expect(html.querySelector('title')?.textContent).toContain(
          activePage === 1
            ? fixture.headline
            : `${fixture.headline}, ${summary}`,
        );
        expect(html.querySelector('link[rel="amphtml"]')).toBeNull();
      },
    );
  });

  it('returns 404 for an unsupported service', async () => {
    const response = await fetch('http://localhost:7081/pidgin/topics');
    expect(response.status).toBe(404);
  });
});
