import { render } from '../react-testing-library-with-providers';
import MediaIndicator from '.';

describe('MediaIndicator', () => {
  it('should render nothing when there is no media type', () => {
    const { container } = render(<MediaIndicator />);

    expect(container).toBeEmptyDOMElement();
  });

  it.each(['video', 'audio'])(
    'should render the %s icon inside an aria-hidden wrapper',
    mediaType => {
      const { container } = render(<MediaIndicator mediaType={mediaType} />);

      const icon = container.querySelector(
        `img[src$="/media-${mediaType}.svg"]`,
      );

      expect(icon).toBeInTheDocument();
      expect(icon?.closest('[aria-hidden="true"]')).toBeInTheDocument();
    },
  );

  it('should apply the className to the wrapper when provided', () => {
    const { container } = render(
      <MediaIndicator mediaType="video" className="custom-class" />,
    );

    expect(container.querySelector('.custom-class')).toHaveAttribute(
      'aria-hidden',
      'true',
    );
  });
});
