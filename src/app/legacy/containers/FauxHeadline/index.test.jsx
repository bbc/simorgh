import { screen } from '@testing-library/react';
import suppressPropWarnings from '#testHelpers/suppressPropWarnings';
import { render } from '../../../components/react-testing-library-with-providers';
import { textBlock } from '../../../models/blocks';
import FauxHeadlineContainer from '.';
import blocksSingleFragment from '../Headings/testHelpers';

describe('FauxHeadline', () => {
  describe('with no data', () => {
    suppressPropWarnings(['blocks', 'supplied']);
    it('should not render anything', () => {
      const { container } = render(<FauxHeadlineContainer />);
      expect(container).toBeEmptyDOMElement();
    });
  });

  describe('with headline data', () => {
    it('should render correctly', () => {
      const data = textBlock('This is a headline!', 'id');

      render(<FauxHeadlineContainer {...data} />);
      expect(screen.getByText('This is a headline!')).toBeInTheDocument();
    });

    describe('with plain text', () => {
      describe('headline', () => {
        // eslint-disable-next-line no-shadow
        const data = {
          blocks: blocksSingleFragment('Plain headline', []),
        };

        it('should render <strong> containing correct text', () => {
          render(<FauxHeadlineContainer {...data} />);
          expect(screen.getByText('Plain headline').tagName).toBe('STRONG');
        });
      });
    });
  });
});
