import { render, screen } from '../react-testing-library-with-providers';
import HeadingBlock, { type HeadingTextBlock } from '.';
import blocksSingleFragment from './fixtures';

const headingWithInlineLanguage = (
  text: string,
  inlineText: string,
  language: string,
): HeadingTextBlock[] => [
  {
    type: 'text',
    model: {
      blocks: [
        {
          type: 'paragraph',
          model: {
            text: `${text}${inlineText}`,
            blocks: [
              {
                id: '1',
                type: 'fragment',
                model: { text, attributes: [] },
              },
              {
                id: '2',
                type: 'inline',
                model: {
                  language,
                  blocks: [
                    {
                      id: '3',
                      type: 'fragment',
                      model: { text: inlineText, attributes: ['italic'] },
                    },
                  ],
                },
              },
            ],
          },
        },
      ],
    },
    position: [1],
  },
];

describe('HeadingBlock', () => {
  it('renders nothing when there are no fragments', () => {
    const { container } = render(<HeadingBlock type="headline" />);

    expect(container).toBeEmptyDOMElement();
  });

  describe('headline', () => {
    it('renders the first headline as a focusable h1 skip link target', () => {
      render(
        <HeadingBlock
          type="headline"
          blocks={blocksSingleFragment('Plain headline')}
        />,
      );

      const heading = screen.getByRole('heading', {
        level: 1,
        name: 'Plain headline',
      });
      expect(heading).toHaveAttribute('id', 'content');
      expect(heading).toHaveAttribute('tabindex', '-1');
    });

    it('renders a later headline as a strong element without an id or tab index', () => {
      render(
        <HeadingBlock
          type="headline"
          blocks={blocksSingleFragment('Sample headline', [], 2)}
        />,
      );

      const strong = screen.getByText('Sample headline');
      expect(strong.tagName).toBe('STRONG');
      expect(strong).not.toHaveAttribute('id');
      expect(strong).not.toHaveAttribute('tabindex');
      expect(screen.queryByRole('heading')).not.toBeInTheDocument();
    });

    it('renders bold and italic fragments', () => {
      render(
        <HeadingBlock
          type="headline"
          blocks={blocksSingleFragment('Bold italic', ['bold', 'italic'])}
        />,
      );

      const heading = screen.getByRole('heading', { level: 1 });
      expect(heading.querySelector('b')).toBeInTheDocument();
      expect(heading.querySelector('i')).toBeInTheDocument();
    });

    it('adds the passed className', () => {
      render(
        <HeadingBlock
          type="headline"
          className="article-heading"
          blocks={blocksSingleFragment('Plain headline')}
        />,
      );

      expect(screen.getByRole('heading', { level: 1 })).toHaveClass(
        'article-heading',
      );
    });
  });

  describe('subheadline', () => {
    it('renders a focusable h2 with an id from its text', () => {
      render(
        <HeadingBlock
          type="subheadline"
          blocks={blocksSingleFragment('Plain subheadline!')}
        />,
      );

      const heading = screen.getByRole('heading', {
        level: 2,
        name: 'Plain subheadline!',
      });
      expect(heading).toHaveAttribute('id', 'Plain-subheadline');
      expect(heading).toHaveAttribute('tabindex', '-1');
    });

    it('does not use the skip link id when it is first', () => {
      render(
        <HeadingBlock
          type="subheadline"
          blocks={blocksSingleFragment('Content')}
        />,
      );

      expect(screen.getByRole('heading', { level: 2 })).toHaveAttribute(
        'id',
        'Content',
      );
    });
  });

  it('renders inline blocks in a span with their language', () => {
    render(
      <HeadingBlock
        type="headline"
        blocks={headingWithInlineLanguage('Hello ', 'world', 'en-GB')}
      />,
    );

    const heading = screen.getByRole('heading', {
      level: 1,
      name: 'Hello world',
    });
    const inlineSpan = heading.querySelector('span[lang="en-GB"]');
    expect(inlineSpan).toHaveTextContent('world');
    expect(inlineSpan?.querySelector('i')).toHaveTextContent('world');
  });

  it('renders an RTL service headline and subheadline', () => {
    const headline = 'عنوان رئيسي';
    const subheadline = 'عنوان فرعي؟';

    render(
      <>
        <HeadingBlock type="headline" blocks={blocksSingleFragment(headline)} />
        <HeadingBlock
          type="subheadline"
          blocks={blocksSingleFragment(subheadline, [], 2)}
        />
      </>,
      { service: 'arabic' },
    );

    expect(
      screen.getByRole('heading', { level: 1, name: headline }),
    ).toHaveAttribute('id', 'content');
    expect(
      screen.getByRole('heading', { level: 2, name: subheadline }),
    ).toHaveAttribute('id', 'عنوان-فرعي');
  });
});
