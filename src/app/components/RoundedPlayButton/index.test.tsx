import { render } from '../react-testing-library-with-providers';
import RoundedPlayButton from '.';

describe('RoundedPlayButton', () => {
  it('should render a play button svg that is hidden from assistive technology', () => {
    const { container } = render(<RoundedPlayButton />);

    expect(container.querySelector('svg.rounded-play-button')).toHaveAttribute(
      'focusable',
      'false',
    );
    expect(container.firstChild).toHaveAttribute('aria-hidden', 'true');
  });

  it('should render the ring, inner and triangle parts that parents restyle on hover', () => {
    const { container } = render(<RoundedPlayButton />);

    expect(
      container.querySelector('.rounded-play-button__ring'),
    ).toBeInTheDocument();
    expect(
      container.querySelector('.rounded-play-button__inner'),
    ).toBeInTheDocument();
    expect(
      container.querySelector('.rounded-play-button__triangle'),
    ).toBeInTheDocument();
  });
});
