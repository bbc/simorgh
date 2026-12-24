import { screen } from '@testing-library/react';
import { textBlock } from '#models/blocks';
import suppressPropWarnings from '#testHelpers/suppressPropWarnings';
import { render } from '../../../components/react-testing-library-with-providers';
import HeadingsContainer from '.';
import blocksSingleFragment from './testHelpers';

const textItalicFragmentPart = (text1, text2Italic, text3) => [
  {
    id: '12398083',
    type: 'text',
    model: {
      blocks: [
        {
          id: '98239082',
          type: 'paragraph',
          model: {
            text: text1 + text2Italic + text3,
            blocks: [
              {
                id: '23048106',
                type: 'fragment',
                model: {
                  text: text1,
                  attributes: [],
                },
              },
              {
                id: '82892194',
                type: 'fragment',
                model: {
                  text: text2Italic,
                  attributes: ['italic'],
                },
              },
              {
                id: '34219424',
                type: 'fragment',
                model: {
                  text: text3,
                  attributes: [],
                },
              },
            ],
          },
        },
      ],
    },
  },
];

const template = (title, text, type) => {
  describe(title, () => {
    const data = {
      ...textBlock(text, 'mock-id'),
      type,
    };
    it('should render correctly', () => {
      render(<HeadingsContainer {...data} />);
      expect(screen.getByRole('heading', { name: text })).toBeInTheDocument();
    });
  });
};

describe('Headings', () => {
  describe('with no data', () => {
    suppressPropWarnings(['type', 'undefined']);
    suppressPropWarnings(['blocks', 'supplied']);
    it('should not render anything', () => {
      const { container } = render(<HeadingsContainer />);
      expect(container).toBeEmptyDOMElement();
    });
  });

  template('with headline data', 'This is a headline!', 'headline');
  template('with subheadline data', 'This is a subheadline', 'subheadline');

  describe('with plain text', () => {
    describe('headline', () => {
      const data = {
        blocks: blocksSingleFragment('Plain headline', []),
        type: 'headline',
      };

      it('should render h1 containing correct text', () => {
        render(<HeadingsContainer {...data} />);
        expect(
          screen.getByRole('heading', { level: 1, name: 'Plain headline' }),
        ).toBeInTheDocument();
      });

      it('should have an id for the skiplink with value "content"', () => {
        const { getByText } = render(<HeadingsContainer {...data} />);

        expect(getByText('Plain headline').getAttribute('id')).toBe('content');
      });
    });

    describe('subheadline', () => {
      const data = {
        blocks: blocksSingleFragment('Plain subheadline', []),
        type: 'subheadline',
      };

      it('should render h2 containing correct text', () => {
        render(<HeadingsContainer {...data} />);
        expect(
          screen.getByRole('heading', { level: 2, name: 'Plain subheadline' }),
        ).toBeInTheDocument();
      });

      it('should have an id of sanitised text', () => {
        const { getByText } = render(<HeadingsContainer {...data} />);

        expect(getByText('Plain subheadline').getAttribute('id')).toBe(
          'Plain-subheadline',
        );
      });
    });
  });

  describe('with rich text', () => {
    describe('headline with italic text', () => {
      const data = {
        blocks: blocksSingleFragment('All is italic', ['italic']),
        type: 'headline',
      };

      it('should render h1 with <i> tag', () => {
        render(<HeadingsContainer {...data} />);
        const heading = screen.getByRole('heading', { level: 1 });
        expect(heading.querySelector('i')).toBeInTheDocument();
      });
    });

    describe('headline with bold text', () => {
      const data = {
        blocks: blocksSingleFragment('All is bold', ['bold']),
        type: 'headline',
      };

      it('should render h1 with <b> tag', () => {
        render(<HeadingsContainer {...data} />);
        const heading = screen.getByRole('heading', { level: 1 });
        expect(heading.querySelector('b')).toBeInTheDocument();
      });
    });

    describe('should render headline with bold & italic text', () => {
      const data = {
        blocks: blocksSingleFragment('All is bold and italic', [
          'bold',
          'italic',
        ]),
        type: 'headline',
      };

      it('should render h1 with <b><i> tags', () => {
        render(<HeadingsContainer {...data} />);
        const heading = screen.getByRole('heading', { level: 1 });
        expect(heading.querySelector('b')).toBeInTheDocument();
        expect(heading.querySelector('i')).toBeInTheDocument();
      });
    });

    describe('should render headline with italic & bold text', () => {
      const data = {
        blocks: blocksSingleFragment('All is italic and bold', [
          'italic',
          'bold',
        ]),
        type: 'headline',
      };

      it('should render h1 with <b><i> tags', () => {
        render(<HeadingsContainer {...data} />);
        const heading = screen.getByRole('heading', { level: 1 });
        expect(heading.querySelector('b')).toBeInTheDocument();
        expect(heading.querySelector('i')).toBeInTheDocument();
      });
    });

    describe('with different attributes', () => {
      describe('should render headline with only middle of text italic', () => {
        const data = {
          blocks: textItalicFragmentPart('This is ', 'very', ' important'),
          type: 'headline',
        };

        it('should render correctly', () => {
          render(<HeadingsContainer {...data} />);
          expect(
            screen.getByRole('heading', { name: /This is very important/ }),
          ).toBeInTheDocument();
        });
      });
    });
  });

  describe('in the middle of articles', () => {
    const data = {
      blocks: blocksSingleFragment('Sample headline', [], 2),
      type: 'headline',
    };

    it('should render correctly', () => {
      render(<HeadingsContainer {...data} />);
      expect(screen.getByText('Sample headline')).toBeInTheDocument();
    });

    it('should use <strong> element', () => {
      const { getByText } = render(<HeadingsContainer {...data} />);
      expect(getByText('Sample headline').nodeName).toBe('STRONG');
    });

    it('should not have a tab index', () => {
      const { getByText } = render(<HeadingsContainer {...data} />);
      expect(getByText('Sample headline')).not.toHaveAttribute('tabindex');
    });

    it('should not have an id', () => {
      const { getByText } = render(<HeadingsContainer {...data} />);
      expect(getByText('Sample headline')).not.toHaveAttribute('id');
    });
  });
});
