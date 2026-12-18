import { render } from '#app/components/react-testing-library-with-providers';
import RecommendationsImage from '.';

const indexFixtureData = {
  width: 1023,
  height: 575,
  altText: 'dolar TL',
  copyrightHolder: 'Getty Images',
  originCode: 'cpsprodpb',
  locator: '98dd/live/59717db0-1f53-11ed-aa9d-57accb179502.jpg',
};

describe('RecommendationsImage', () => {
  it('should render one image with src & alt attributes', () => {
    const { container } = render(
      <RecommendationsImage image={indexFixtureData} />,
    );

    expect(container.getElementsByTagName('img').length).toEqual(1);
    expect(
      container.getElementsByTagName('img')[0].getAttribute('src'),
    ).toEqual(
      `https://ichef.bbci.co.uk/ace/ws/660/cpsprodpb/98dd/live/59717db0-1f53-11ed-aa9d-57accb179502.jpg.webp`,
    );
    expect(
      container.getElementsByTagName('img')[0].getAttribute('alt'),
    ).toEqual('dolar TL');
    expect(
      container.getElementsByTagName('img')[0].getAttribute('sizes'),
    ).toEqual('(min-width: 37.5rem) 7.5rem, (min-width: 25rem) 6.8rem, 4.7rem');
  });

  it('should not render an image if image object does not exist', () => {
    const { container } = render(<RecommendationsImage image={null} />);

    const image = container.querySelector('img');

    expect(image).not.toBeInTheDocument();
  });
});
