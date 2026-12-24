import { render, screen } from '../react-testing-library-with-providers';
import TextBlock from '.';
import { textBlocks } from './fixtures';

describe('TextBlock', () => {
  it('renders nothing without blocks', () => {
    const { container } = render(<TextBlock />);

    expect(container).toBeEmptyDOMElement();
  });

  it('renders paragraphs, and unordered and ordered lists as bulleted lists', () => {
    render(<TextBlock blocks={textBlocks} />);

    expect(
      screen.getByText('This is another paragraph.').closest('p'),
    ).toBeInTheDocument();
    expect(screen.getAllByRole('list').map(list => list.tagName)).toEqual([
      'UL',
      'UL',
    ]);
    expect(
      screen.getByText('An ordered list item').closest('li'),
    ).toBeInTheDocument();
  });

  it('marks article body paragraphs for the sticky navigation threshold', () => {
    render(<TextBlock blocks={textBlocks} isArticleBody />);

    expect(
      screen.getByText('This is another paragraph.').closest('p'),
    ).toHaveAttribute('data-sticky-nav-anchor', 'true');
  });

  it('does not mark non-article paragraphs', () => {
    render(<TextBlock blocks={textBlocks} />);

    expect(
      screen.getByText('This is another paragraph.').closest('p'),
    ).not.toHaveAttribute('data-sticky-nav-anchor');
  });

  it('replaces the default renderers with componentsToRender', () => {
    render(
      <TextBlock
        blocks={textBlocks}
        componentsToRender={{ paragraph: () => <hr /> }}
      />,
    );

    expect(screen.getAllByRole('separator')).toHaveLength(2);
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });
});
