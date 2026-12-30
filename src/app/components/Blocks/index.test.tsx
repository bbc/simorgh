import { render, screen } from '../react-testing-library-with-providers';
import Blocks from '.';

const componentsToRender = {
  headline: ({ text }: { text: string }) => <h2>{text}</h2>,
  link: ({ text, href }: { text: string; href: string }) => (
    <a href={href}>{text}</a>
  ),
};

describe('Blocks', () => {
  it('renders registered blocks in order and skips unknown or missing types', () => {
    const { container } = render(
      <Blocks
        blocks={[
          { type: 'headline', model: { text: 'Headline' } },
          { type: 'unknown', model: {} },
          { model: { text: 'No type' } },
          { type: 'link', model: { text: 'Related story', href: '/news' } },
        ]}
        componentsToRender={componentsToRender}
      />,
    );

    expect([...container.children]).toEqual([
      screen.getByRole('heading', { level: 2, name: 'Headline' }),
      screen.getByRole('link', { name: 'Related story' }),
    ]);
    expect(screen.getByRole('link')).toHaveAttribute('href', '/news');
  });

  it('renders nothing without a renderer map', () => {
    const { container } = render(
      <Blocks blocks={[{ type: 'headline', model: { text: 'Headline' } }]} />,
    );

    expect(container).toBeEmptyDOMElement();
  });

  it('uses the previous input block type and lets the model override metadata props', () => {
    const renderParagraph = jest.fn(({ text }: { text: string }) => (
      <p>{text}</p>
    ));

    render(
      <Blocks
        blocks={[
          { type: 'skipped', model: {} },
          {
            type: 'paragraph',
            position: [1],
            blockGroupType: 'group',
            blockGroupIndex: 2,
            model: { text: 'Paragraph', position: [3] },
          },
        ]}
        componentsToRender={{ paragraph: renderParagraph }}
      />,
    );

    expect(renderParagraph.mock.calls[0]?.[0]).toEqual({
      position: [3],
      type: 'paragraph',
      typeOfPreviousBlock: 'skipped',
      blockGroupType: 'group',
      blockGroupIndex: 2,
      text: 'Paragraph',
    });
  });

  it('adds a div wrapper only when the block requests clearance', () => {
    const { container } = render(
      <Blocks
        blocks={[
          { type: 'headline', model: { text: 'Unwrapped' } },
          {
            type: 'headline',
            model: { text: 'Wrapped' },
            simorghMetadata: { clear: true },
          },
        ]}
        componentsToRender={componentsToRender}
      />,
      { service: 'arabic' },
    );

    const wrapper = screen.getByRole('heading', {
      name: 'Wrapped',
    }).parentElement;
    expect(wrapper?.tagName).toBe('DIV');
    expect([...container.children]).toEqual([
      screen.getByRole('heading', { name: 'Unwrapped' }),
      wrapper,
    ]);
  });

  it('keeps keyed blocks mounted when their order changes', () => {
    const first = { id: 'one', type: 'headline', model: { text: 'First' } };
    const second = { id: 'two', type: 'headline', model: { text: 'Second' } };
    const { rerender } = render(
      <Blocks
        blocks={[first, second]}
        componentsToRender={componentsToRender}
      />,
    );
    const heading = screen.getByRole('heading', { name: 'First' });

    rerender(
      <Blocks
        blocks={[second, first]}
        componentsToRender={componentsToRender}
      />,
    );

    expect(screen.getByRole('heading', { name: 'First' })).toBe(heading);
  });
});
