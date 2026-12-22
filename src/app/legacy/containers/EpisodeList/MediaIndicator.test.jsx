import { render } from '../../../components/react-testing-library-with-providers';
import MediaIndicator from './MediaIndicator';

describe('EpisodeList - MediaIndicator', () => {
  it('should render a play button svg that is hidden from assistive technology', () => {
    const { container } = render(<MediaIndicator size="2.5rem" />);

    expect(container.querySelector('svg.rounded-play-button')).toHaveAttribute(
      'focusable',
      'false',
    );
    expect(container.firstChild).toHaveAttribute('aria-hidden', 'true');
  });

  it('should size the wrapper using the size prop', () => {
    const { container } = render(<MediaIndicator size="2.5rem" />);

    expect(container.firstChild).toHaveStyle({
      width: '2.5rem',
      height: '2.5rem',
    });
  });
});
