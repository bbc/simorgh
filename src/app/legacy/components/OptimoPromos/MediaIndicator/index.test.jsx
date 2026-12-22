import { useMemo } from 'react';
import { render } from '../../../../components/react-testing-library-with-providers';
import PromoContext from '../PromoContext';
import MediaIndicator from '.';

const Fixture = ({ mediaType, className }) => {
  const contextValue = useMemo(() => ({ mediaType }), [mediaType]);

  return (
    <PromoContext.Provider value={contextValue}>
      <MediaIndicator className={className} />
    </PromoContext.Provider>
  );
};

describe('Promo - MediaIndicator', () => {
  it('should render nothing when there is no media type', () => {
    const { container } = render(<Fixture />);

    expect(container).toBeEmptyDOMElement();
  });

  it.each(['video', 'audio'])(
    'should render the %s icon inside an aria-hidden wrapper',
    mediaType => {
      const { container } = render(<Fixture mediaType={mediaType} />);

      const icon = container.querySelector(
        `img[src$="/media-${mediaType}.svg"]`,
      );

      expect(icon).toBeInTheDocument();
      expect(icon.closest('[aria-hidden="true"]')).toBeInTheDocument();
    },
  );

  it('should apply the className to the wrapper when provided', () => {
    const { container } = render(
      <Fixture mediaType="video" className="custom-class" />,
    );

    expect(container.querySelector('.custom-class')).toHaveAttribute(
      'aria-hidden',
      'true',
    );
  });
});
