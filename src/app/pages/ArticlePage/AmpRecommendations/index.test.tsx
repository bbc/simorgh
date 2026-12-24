import { runInNewContext } from 'vm';
import { render } from '#app/components/react-testing-library-with-providers';
import AmpRecommendations from '.';
import getRemoteDataScript, { getEndpoint } from './getRemoteDataScript';

const toggles = {
  clientSideOjs: { enabled: true },
  midArticleOnwardJourney: { enabled: true },
};

const endpoint = getEndpoint({
  onwardJourney: 'mostRead',
  service: 'pidgin',
});

const item = {
  id: 'urn:bbc:optimo:other',
  title: 'Another story',
  href: '/pidgin/articles/other',
  indexImage: {
    width: 640,
    height: 360,
    altText: 'Another story',
    path: '/cpsprodpb/image.jpg',
  },
};

const executeScript = async ({
  data,
  ok = true,
  error,
}: {
  data?: unknown;
  ok?: boolean;
  error?: Error;
}) => {
  const fetch = error
    ? jest.fn().mockRejectedValue(error)
    : jest.fn().mockResolvedValue({
        ok,
        json: async () => ({ data }),
      });
  const exportFunction = jest.fn();
  runInNewContext(
    getRemoteDataScript({
      endpoint,
      articleId: 'urn:bbc:optimo:current',
    }),
    { fetch, exportFunction, URL },
  );
  expect(exportFunction).toHaveBeenCalledWith(
    'getRemoteData',
    expect.any(Function),
  );
  return { result: await exportFunction.mock.calls[0][1](), fetch };
};

describe('AMP recommendations', () => {
  it('fetches BFF data, excludes the current article and limits recommendations to four', async () => {
    const { result, fetch } = await executeScript({
      data: {
        items: [
          { ...item, id: 'urn:bbc:optimo:current' },
          { ...item, href: '/pidgin/articles/current/amp' },
          item,
          ...Array.from({ length: 5 }, (_, index) => ({
            ...item,
            id: `other-${index}`,
          })),
        ],
      },
    });

    expect(fetch).toHaveBeenCalledWith(endpoint);
    expect(result.items.hasItems).toBe(true);
    expect(result.items.items).toHaveLength(4);
    expect(result.items.items[0]).toEqual({
      title: item.title,
      href: item.href,
      image: {
        src: expect.stringContaining('/ace/ws/240/cpsprodpb/image.jpg'),
        width: 640,
        height: 360,
        alt: '',
        copyright: '',
      },
    });
  });

  it('supports Optimo promo images and text-only recommendations', async () => {
    const { result } = await executeScript({
      data: {
        items: [
          {
            ...item,
            indexImage: undefined,
            images: {
              defaultPromoImage: {
                blocks: [
                  {
                    type: 'rawImage',
                    model: {
                      width: 800,
                      height: 450,
                      originCode: 'cpsprodpb',
                      locator: 'optimo.jpg',
                    },
                  },
                  {
                    type: 'altText',
                    model: {
                      blocks: [
                        { model: { blocks: [{ model: { text: 'A photo' } }] } },
                      ],
                    },
                  },
                ],
              },
            },
          },
          { ...item, indexImage: undefined },
          // eslint-disable-next-line no-script-url
          { ...item, href: 'javascript:alert(1)' },
        ],
      },
    });
    expect(result.items.items).toHaveLength(2);
    expect(result.items.items[0].image.alt).toBe('A photo');
    expect(result.items.items[1].image).toBeNull();
  });

  it.each([
    { data: { items: [] } },
    { data: null },
    { data: { items: [{ ...item, id: 'current' }] } },
    { ok: false },
    { error: new Error('Offline') },
  ])('returns no journey on empty or failed requests: %p', async input => {
    const { result } = await executeScript(input);
    expect(result).toEqual({ items: { items: [], hasItems: false } });
  });

  it('renders AMP data and list components with translated accessible template content', () => {
    const { container } = render(<AmpRecommendations articleId="current" />, {
      service: 'pidgin',
      isAmp: true,
      toggles,
    });
    const list = container.querySelector('amp-list');
    expect(list).toHaveAttribute(
      'src',
      'amp-script:amp-recommendations-data.getRemoteData',
    );
    expect(list).toHaveAttribute('single-item');
    expect(container.querySelector('amp-script')).toHaveAttribute('nodom');
    const template = container.querySelector('template');
    expect(template?.querySelector('section')).toHaveAttribute(
      'aria-labelledby',
      'recommendations-heading',
    );
    expect(
      template?.querySelector('#recommendations-heading'),
    ).toHaveTextContent('Di one wey oda users dey read well well');
    expect(
      template?.querySelector('a[href="#end-of-recommendations"]'),
    ).toHaveTextContent(
      'Skip Di one wey oda users dey read well well and continue reading',
    );
    expect(template?.querySelector('amp-img')).toHaveAttribute(
      'alt',
      '{{alt}}',
    );
  });

  it.each([
    { isAmp: false, toggles },
    {
      isAmp: true,
      toggles: { ...toggles, clientSideOjs: { enabled: false } },
    },
    {
      isAmp: true,
      toggles: {
        ...toggles,
        midArticleOnwardJourney: { enabled: false },
      },
    },
  ])('does not render outside enabled AMP journeys: %p', options => {
    const { container } = render(<AmpRecommendations articleId="current" />, {
      service: 'pidgin',
      ...options,
    });
    expect(container).toBeEmptyDOMElement();
  });

  it('serializes script configuration without allowing closing script tags', () => {
    expect(
      getRemoteDataScript({
        articleId: '</script><img src=x onerror=alert(1)>',
        endpoint,
      }),
    ).not.toContain('</script>');
  });
});
