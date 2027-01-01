import { render, screen } from '../react-testing-library-with-providers';
import ParagraphBlock from '.';
import { fragmentBlock, urlLinkBlock } from '../TextBlock/fixtures';

const inlineBlock = {
  id: 'inline',
  type: 'inline',
  model: {
    language: 'fa',
    blocks: [urlLinkBlock('چیسربرگر', 'https://www.example.com', true)],
  },
};

const blocks = [
  fragmentBlock('This is some text.', ['bold']),
  urlLinkBlock('a link', '/news'),
];

describe('ParagraphBlock', () => {
  it('renders its fragments and links inside a paragraph', () => {
    render(<ParagraphBlock blocks={blocks} />);

    const paragraph = screen.getByText('This is some text.').closest('p');
    expect(paragraph).toContainElement(
      screen.getByRole('link', { name: 'a link' }),
    );
  });

  it('renders inline blocks with their language', () => {
    render(<ParagraphBlock blocks={[inlineBlock]} />);

    expect(screen.getByRole('link').closest('span[lang]')).toHaveAttribute(
      'lang',
      'fa',
    );
  });

  it.each([
    ['news', 'ltr'],
    ['arabic', 'rtl'],
  ] as const)(
    'sets the %s service direction on the paragraph',
    (service, dir) => {
      render(<ParagraphBlock blocks={blocks} />, { service });

      expect(
        screen.getByText('This is some text.').closest('p'),
      ).toHaveAttribute('dir', dir);
    },
  );

  it('marks article body paragraphs and keeps the consumer class', () => {
    render(
      <ParagraphBlock blocks={blocks} className="consumer" isArticleBody />,
    );
    const paragraph = screen.getByText('This is some text.').closest('p');

    expect(paragraph).toHaveAttribute('data-sticky-nav-anchor', 'true');
    expect(paragraph).toHaveClass('consumer');
  });

  it('does not mark other paragraphs as sticky navigation anchors', () => {
    render(<ParagraphBlock blocks={blocks} />);

    expect(
      screen.getByText('This is some text.').closest('p'),
    ).not.toHaveAttribute('data-sticky-nav-anchor');
  });
});
