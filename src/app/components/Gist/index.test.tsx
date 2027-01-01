import { render, screen } from '../react-testing-library-with-providers';
import Gist from '.';
import fixtureData, { fixtureDataOneItem } from './fixtures';
import { listBlock, listItemBlock, fragmentBlock } from '../TextBlock/fixtures';

describe('Gist', () => {
  it.each([
    ['news', 'At a glance'],
    ['arabic', 'ملخص'],
  ] as const)('renders a region labelled by the %s title', (service, title) => {
    render(<Gist blocks={fixtureData} />, { service });

    expect(screen.getByRole('region', { name: title })).toContainElement(
      screen.getByRole('list'),
    );
  });

  it.each([
    ['multiple', fixtureData, 5],
    ['one', fixtureDataOneItem, 1],
  ])('renders %s list items', (_, blocks, expectedItems) => {
    render(<Gist blocks={blocks} />);

    expect(screen.getAllByRole('listitem')).toHaveLength(expectedItems);
  });

  it('renders grey 6 bullets', () => {
    render(<Gist blocks={fixtureData} />);

    expect(
      screen.getByRole('list').style.getPropertyValue('--bullet-point-colour'),
    ).toBe('#545658');
  });

  it('renders only unordered lists from its text blocks', () => {
    const blocks = [
      {
        id: 'text',
        type: 'text',
        model: {
          blocks: [
            {
              id: 'paragraph',
              type: 'paragraph',
              model: { blocks: [fragmentBlock('A paragraph')] },
            },
            listBlock(
              'ordered',
              [listItemBlock('ordered-item', [fragmentBlock('Ordered')])],
              'orderedList',
            ),
            listBlock('unordered', [
              listItemBlock('unordered-item', [fragmentBlock('Unordered')]),
            ]),
          ],
        },
      },
    ];
    render(<Gist blocks={blocks} />);

    expect(screen.getByRole('listitem')).toHaveTextContent('Unordered');
    expect(screen.queryByText('A paragraph')).not.toBeInTheDocument();
    expect(screen.queryByText('Ordered')).not.toBeInTheDocument();
  });
});
