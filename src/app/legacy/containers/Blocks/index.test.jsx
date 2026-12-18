import { blockContainingText, singleTextBlock } from '#models/blocks';
import {
  shouldMatchSnapshot,
  isNull,
} from '#psammead/psammead-test-helpers/src';
import {
  fireEvent,
  render,
  screen,
} from '#app/components/react-testing-library-with-providers';
import Blocks from './index';

const unknownTestBlock = {
  type: 'test',
  model: {
    blocks: [
      {
        model: {
          text: 'This is some test content!',
        },
      },
    ],
  },
};

const parentBlockNotAllowed = {
  type: 'image',
  model: {
    blocks: [
      {
        type: 'rawImage',
        model: {
          width: 640,
          height: 420,
          locator: 'E7DB/production/_101655395_paulineclayton.jpg',
          originCode: 'cpsprodpb',
          copyrightHolder: 'BBC',
        },
      },
      blockContainingText('altText', 'Pauline Clayton'),
      blockContainingText(
        'caption',
        'Former embroider Pauline Clayton described the gift as "lovely"',
      ),
    ],
  },
};

describe('Blocks', () => {
  it('passes each block the type of the preceding block', () => {
    const ShowPreviousType = ({ type, typeOfPreviousBlock }) => (
      <p>{`${type}:${typeOfPreviousBlock || 'none'}`}</p>
    );
    render(
      <Blocks
        blocks={[{ type: 'first' }, { type: 'second' }, { type: 'third' }]}
        componentsToRender={{
          first: ShowPreviousType,
          second: ShowPreviousType,
          third: ShowPreviousType,
        }}
      />,
    );
    expect(screen.getByText('first:none')).toBeInTheDocument();
    expect(screen.getByText('second:first')).toBeInTheDocument();
    expect(screen.getByText('third:second')).toBeInTheDocument();
  });

  it('preserves block state by ID when blocks are reordered', () => {
    const InputBlock = ({ label }) => <input aria-label={label} />;
    const components = { input: InputBlock };
    const first = { id: 'first', type: 'input', model: { label: 'First' } };
    const second = { id: 'second', type: 'input', model: { label: 'Second' } };
    const { rerender } = render(
      <Blocks blocks={[first, second]} componentsToRender={components} />,
    );
    fireEvent.change(screen.getByLabelText('First'), {
      target: { value: 'Draft' },
    });
    rerender(
      <Blocks blocks={[second, first]} componentsToRender={components} />,
    );
    expect(screen.getByLabelText('First')).toHaveValue('Draft');
    expect(screen.getByLabelText('Second')).toHaveValue('');
  });
  const componentsToRender = {
    headline: () => <h1>A headline</h1>,
    subheadline: () => <h2>A subheadline</h2>,
    text: () => <p>Some text</p>,
  };

  const blocks = [
    blockContainingText('headline', 'This is a headline!', 'mock-id-1'),
    blockContainingText('subheadline', 'This is a subheadline!', 'mock-id-2'),
    singleTextBlock('This is some text content!', 'mock-id-3'),
  ];

  shouldMatchSnapshot(
    'should render correctly',
    <Blocks blocks={blocks} componentsToRender={componentsToRender} />,
  );

  describe('with mixed set of known and unknown blocks', () => {
    const mixedBlocks = [
      blockContainingText('headline', 'This is a headline!', 'mock-id-1'),
      blockContainingText('subheadline', 'This is a subheadline!', 'mock-id-2'),
      singleTextBlock('This is some text content!', 'mock-id-3'),
      unknownTestBlock,
      parentBlockNotAllowed,
    ];

    shouldMatchSnapshot(
      'should render known blocks; unknown blocks rendered null',
      <Blocks blocks={mixedBlocks} componentsToRender={componentsToRender} />,
    );
  });

  describe('with unknown blocks', () => {
    const unknownBlocks = [unknownTestBlock, parentBlockNotAllowed];

    isNull(
      'should render correctly as null',
      <Blocks blocks={unknownBlocks} componentsToRender={componentsToRender} />,
    );
  });
});
