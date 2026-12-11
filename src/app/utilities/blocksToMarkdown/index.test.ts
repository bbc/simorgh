import russianArticle from '#data/russian/articles/c6wyzl2xdyz2o.json';
import { Article } from '#app/models/types/optimo';
import blocksToMarkdown from '.';

describe('blocksToMarkdown', () => {
  it('renders headings, nested paragraphs and plain paragraphs', () => {
    expect(
      blocksToMarkdown([
        {
          type: 'headline',
          model: {
            blocks: [
              {
                type: 'text',
                model: {
                  blocks: [{ type: 'paragraph', model: { text: 'Headline' } }],
                },
              },
            ],
          },
        },
        { type: 'subheadline', model: { text: 'Subheadline' } },
        {
          type: 'text',
          model: {
            blocks: [
              {
                type: 'paragraph',
                model: {
                  blocks: [
                    { type: 'fragment', model: { text: 'First ' } },
                    { type: 'fragment', model: { text: 'paragraph' } },
                  ],
                },
              },
              { type: 'paragraph', model: { text: 'Second paragraph' } },
            ],
          },
        },
      ]),
    ).toBe(
      '# Headline\n\n## Subheadline\n\nFirst paragraph\n\nSecond paragraph',
    );
  });

  it('renders images independently of child block order', () => {
    expect(
      blocksToMarkdown([
        {
          type: 'image',
          model: {
            blocks: [
              { type: 'caption', model: { text: 'Caption' } },
              {
                type: 'rawImage',
                model: { locator: 'image.jpg', originCode: 'cpsprodpb' },
              },
              { type: 'altText', model: { text: 'Image description' } },
            ],
          },
        },
      ]),
    ).toBe(
      '![Image description](https://ichef.bbci.co.uk/ace/ws/800/cpsprodpb/image.jpg.webp)',
    );
  });

  it.each([
    {
      originCode: 'cpsprodpb',
      locator: 'image.jpg.webp',
      expectedUrl:
        'https://ichef.bbci.co.uk/ace/ws/800/cpsprodpb/image.jpg.webp',
    },
    {
      originCode: 'mpv',
      locator: 'https://ichef.bbci.co.uk/images/ic/640xn/p01k6mtv.jpg',
      expectedUrl: 'https://ichef.bbci.co.uk/images/ic/800xn/p01k6mtv.jpg.webp',
    },
    {
      originCode: 'pips',
      locator:
        'https://ichef.bbci.co.uk/ace/standard/{width}/galileo/p0p4qjjk.jpg',
      expectedUrl:
        'https://ichef.bbci.co.uk/ace/standard/800/galileo/p0p4qjjk.jpg.webp',
    },
    {
      originCode: undefined,
      locator: 'image.png',
      expectedUrl:
        'https://ichef.bbci.co.uk/ace/ws/800/cpsprodpb/image.png.webp',
    },
  ])(
    'builds image URLs for $originCode and $locator',
    ({ originCode, locator, expectedUrl }) => {
      expect(
        blocksToMarkdown([
          {
            type: 'image',
            model: {
              blocks: [{ type: 'rawImage', model: { originCode, locator } }],
            },
          },
        ]),
      ).toBe(`![](${expectedUrl})`);
    },
  );

  it('uses the configured iChef host for body images', () => {
    const originalHost = process.env.SIMORGH_ICHEF_BASE_URL;
    process.env.SIMORGH_ICHEF_BASE_URL = 'https://ichef.test.bbci.co.uk';

    try {
      expect(
        blocksToMarkdown([
          {
            type: 'image',
            model: {
              blocks: [
                {
                  type: 'rawImage',
                  model: { originCode: 'cpsdevpb', locator: 'image.jpg' },
                },
              ],
            },
          },
        ]),
      ).toBe(
        '![](https://ichef.test.bbci.co.uk/ace/ws/800/cpsdevpb/image.jpg.webp)',
      );
    } finally {
      if (originalHost === undefined) {
        delete process.env.SIMORGH_ICHEF_BASE_URL;
      } else {
        process.env.SIMORGH_ICHEF_BASE_URL = originalHost;
      }
    }
  });

  it.each([
    ['1. Literal numbered text', '1\\. Literal numbered text'],
    ['# Literal heading', '\\# Literal heading'],
    ['> Literal quote', '\\> Literal quote'],
    ['- Literal list', '\\- Literal list'],
    [
      '*literal* _text_ [link](url)',
      '\\*literal\\* \\_text\\_ \\[link\\]\\(url\\)',
    ],
    ['`code` <tag> &copy;', '\\`code\\` \\<tag\\> \\&copy;'],
    ['Literal\n===', 'Literal\n\\=\\=\\='],
    ['A \\ B', 'A \\\\ B'],
  ])('escapes literal paragraph text: %s', (text, expected) => {
    expect(blocksToMarkdown([{ type: 'paragraph', model: { text } }])).toBe(
      expected,
    );
  });

  it('escapes text fragments before adding heading syntax', () => {
    expect(
      blocksToMarkdown([
        {
          type: 'headline',
          model: {
            blocks: [
              { type: 'fragment', model: { text: '# [Literal]' } },
              { type: 'fragment', model: { text: '*heading*' } },
            ],
          },
        },
      ]),
    ).toBe('# \\# \\[Literal\\]\\*heading\\*');
  });

  it('escapes image descriptions without breaking image syntax', () => {
    expect(
      blocksToMarkdown([
        {
          type: 'image',
          model: {
            blocks: [
              {
                type: 'rawImage',
                model: { locator: 'image.jpg', originCode: 'cpsprodpb' },
              },
              { type: 'altText', model: { text: 'An unmatched ] and *star*' } },
            ],
          },
        },
      ]),
    ).toBe(
      '![An unmatched \\] and \\*star\\*](https://ichef.bbci.co.uk/ace/ws/800/cpsprodpb/image.jpg.webp)',
    );
  });

  it('omits unsupported blocks and images without image data', () => {
    expect(
      blocksToMarkdown([
        { type: 'video', model: {} },
        { type: 'image', model: { blocks: [] } },
        { type: 'paragraph', model: { text: 'Article text' } },
      ]),
    ).toBe('Article text');
  });

  it('renders an empty article', () => {
    expect(blocksToMarkdown([])).toBe('');
  });

  it('renders the Russian article fixture without missing text placeholders', () => {
    const markdown = blocksToMarkdown(
      (russianArticle.data.article as unknown as Article).content.model.blocks,
    );

    expect(markdown).toContain('# ');
    expect(markdown).toContain('![');
    expect(markdown).not.toContain('undefined');
    expect(markdown).not.toContain('[object Object]');
  });
});
