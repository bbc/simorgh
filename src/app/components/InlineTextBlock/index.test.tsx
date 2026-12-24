import Blocks from '#app/components/Blocks';
import { render, screen } from '../react-testing-library-with-providers';
import InlineTextBlock from '.';

const fragmentBlock = (text: string, attributes: string[] = []) => ({
  id: '113144',
  type: 'fragment',
  model: { text, attributes },
});

const urlLinkBlock = (text: string, locator: string, isExternal = false) => ({
  id: '123124',
  type: 'urlLink',
  model: { text, locator, isExternal, blocks: [fragmentBlock(text)] },
});

describe('InlineTextBlock', () => {
  it('renders fragments inside a span with the block language', () => {
    const { container } = render(
      <InlineTextBlock
        blocks={[fragmentBlock('English text', ['italic'])]}
        language="en-GB"
      />,
      { service: 'arabic' },
    );

    const span = container.querySelector('span[lang="en-GB"]');
    expect(span).toHaveTextContent('English text');
    expect(span?.querySelector('i')).toHaveTextContent('English text');
  });

  it('sets lang from the language of an Optimo inline block rendered through Blocks', () => {
    const { container } = render(
      <Blocks
        blocks={[
          {
            id: '113145',
            type: 'inline',
            model: {
              text: 'English text',
              language: 'en-GB',
              blocks: [fragmentBlock('English text')],
            },
          },
        ]}
        componentsToRender={{ inline: InlineTextBlock }}
      />,
      { service: 'persian' },
    );

    expect(container.querySelector('span[lang="en-GB"]')).toHaveTextContent(
      'English text',
    );
  });

  it('omits the lang attribute when no language is given', () => {
    const { container } = render(
      <InlineTextBlock blocks={[fragmentBlock('Some text')]} />,
    );

    expect(container.querySelector('span')).not.toHaveAttribute('lang');
  });

  it('renders urlLink blocks as tracked links in an RTL service', () => {
    const persianText = 'چیسربرگر';
    render(
      <InlineTextBlock
        blocks={[
          fragmentBlock('متن '),
          urlLinkBlock(persianText, 'https://google.com', true),
        ]}
        language="fa"
      />,
      { service: 'persian' },
    );

    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('href', 'https://google.com');
    expect(link).toHaveAttribute('aria-label', `${persianText}، خارجی`);
    expect(link.closest('span[lang="fa"]')).toBeInTheDocument();
  });

  it('ignores block types it cannot render', () => {
    const { container } = render(
      <InlineTextBlock
        blocks={[{ id: '1', type: 'image', model: { text: 'Hidden' } }]}
      />,
    );

    expect(container).not.toHaveTextContent('Hidden');
  });
});
